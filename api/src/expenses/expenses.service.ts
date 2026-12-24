
import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository, SelectQueryBuilder } from 'typeorm';

import { Expense, ExpenseCategory } from './expense.entity';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';
import { ExpenseFilterDto } from './dto/filter-expense.dto';

export interface CategorySummary {
  category: ExpenseCategory;
  total: number;
  percentage: number;
}

export interface MonthlySummary {
  month: string;
  total: number;
}

export interface ExpenseSummary {
  total: number;
  count: number;
  byCategory: CategorySummary[];
  monthly: MonthlySummary[];
}

interface CategoryAggregateRow {
  category: ExpenseCategory;
  totalCents: number | string | null;
  count: number | string | null;
}

interface MonthlyAggregateRow {
  month: string;
  totalCents: number | string | null;
}

@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly repo: Repository<Expense>,
  ) {}

  // Create a new expense
  async create(dto: CreateExpenseDto): Promise<Expense> {
    const expense = this.repo.create({
      ...dto,
      note: dto.note ?? null,
    });

    return this.repo.save(expense);
  }

  // Get all expenses with filters
  async findAll(filters: ExpenseFilterDto): Promise<Expense[]> {
    return this.applyFilters(
      this.repo.createQueryBuilder('expense'),
      filters,
    )
      .orderBy('expense.date', 'DESC')
      .addOrderBy('expense.createdAt', 'DESC')
      .getMany();
  }

  // Get one expense by ID
  async findOne(id: string): Promise<Expense> {
    const expense = await this.repo.findOne({
      where: { id },
    });

    if (!expense) {
      throw new NotFoundException(
        `Expense with id "${id}" not found`,
      );
    }

    return expense;
  }

  // Update an existing expense
  async update(
    id: string,
    dto: UpdateExpenseDto,
  ): Promise<Expense> {
    const expense = await this.findOne(id);

    this.repo.merge(expense, dto);

    return this.repo.save(expense);
  }

  // Delete an expense
  async remove(id: string): Promise<void> {
    const expense = await this.findOne(id);

    await this.repo.remove(expense);
  }

  // Calculate expense summary
  async summary(
    filters: ExpenseFilterDto,
  ): Promise<ExpenseSummary> {
    const base = this.applyFilters(
      this.repo.createQueryBuilder('expense'),
      filters,
    );

    const [categoryRows, monthlyRows, totalRow] =
      await Promise.all([
        base
          .clone()
          .select('expense.category', 'category')
          .addSelect('SUM(expense.amount)', 'totalCents')
          .addSelect('COUNT(*)', 'count')
          .groupBy('expense.category')
          .getRawMany<CategoryAggregateRow>(),

        base
          .clone()
          .select('substr(expense.date, 1, 7)', 'month')
          .addSelect('SUM(expense.amount)', 'totalCents')
          .groupBy('substr(expense.date, 1, 7)')
          .getRawMany<MonthlyAggregateRow>(),

        base
          .clone()
          .select('SUM(expense.amount)', 'totalCents')
          .addSelect('COUNT(*)', 'count')
          .getRawOne<{
            totalCents: number | string | null;
            count: number | string | null;
          }>(),
      ]);

    const totalCents = Math.round(
      Number(totalRow?.totalCents ?? 0),
    );

    const count = Number(totalRow?.count ?? 0);

    // Handle empty expenses
    if (totalCents === 0) {
      return {
        total: 0,
        count: 0,
        byCategory: [],
        monthly: [],
      };
    }

    // Calculate category percentages using basis points
    const parts = categoryRows.map((row) => {
      const cents = Math.round(
        Number(row.totalCents ?? 0),
      );

      const exactBp = (cents * 10000) / totalCents;

      return {
        category: row.category,
        cents,
        bp: Math.floor(exactBp),
        remainder: exactBp - Math.floor(exactBp),
      };
    });

    // Distribute remaining basis points so percentages total 100%
    let leftover =
      10000 - parts.reduce((sum, part) => sum + part.bp, 0);

    const byRemainder = [...parts].sort(
      (a, b) =>
        b.remainder - a.remainder || b.cents - a.cents,
    );

    for (
      let i = 0;
      leftover > 0;
      i++, leftover--
    ) {
      byRemainder[i % byRemainder.length].bp += 1;
    }

    const byCategory: CategorySummary[] = parts
      .sort((a, b) => b.cents - a.cents)
      .map((part) => ({
        category: part.category,
        total: part.cents / 100,
        percentage: part.bp / 100,
      }));

    // Calculate monthly totals
    const monthly: MonthlySummary[] = monthlyRows
      .map((row) => ({
        month: row.month,
        total:
          Math.round(Number(row.totalCents ?? 0)) / 100,
      }))
      .sort((a, b) =>
        a.month.localeCompare(b.month),
      );

    return {
      total: totalCents / 100,
      count,
      byCategory,
      monthly,
    };
  }

  // Shared filtering logic for list and summary
  private applyFilters(
    qb: SelectQueryBuilder<Expense>,
    filters: ExpenseFilterDto,
  ): SelectQueryBuilder<Expense> {
    if (filters.category) {
      qb.andWhere('expense.category = :category', {
        category: filters.category,
      });
    }

    if (filters.from) {
      qb.andWhere('expense.date >= :from', {
        from: filters.from,
      });
    }

    if (filters.to) {
      qb.andWhere('expense.date <= :to', {
        to: filters.to,
      });
    }

    const search = filters.search?.trim();

    if (search) {
      qb.andWhere(
        '(LOWER(expense.title) LIKE LOWER(:search) OR LOWER(expense.note) LIKE LOWER(:search))',
        {
          search: `%${search}%`,
        },
      );
    }

    return qb;
  }
}