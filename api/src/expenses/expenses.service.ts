import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Expense } from './expense.entity';
import { CreateExpenseDto } from './dto/create-expense.dto';
import { UpdateExpenseDto } from './dto/update-expense.dto';

/**
 * The repository is already injected for you. Put ALL business logic in here
 * (not in the controller). Throw NotFoundException for a missing id -> Nest 404s.
 */
@Injectable()
export class ExpensesService {
  constructor(
    @InjectRepository(Expense)
    private readonly repo: Repository<Expense>,
  ) {}

  // TODO: create(dto) -> save and return the new expense
  // TODO: findAll(filters) -> support ?category= ?from= ?to= ?search=
  // TODO: findOne(id) -> return one or throw NotFoundException
  // TODO: update(id, dto) -> partial update
  // TODO: remove(id) -> delete or throw NotFoundException
  // TODO: summary(filters) -> total spend, breakdown by category (sum + %),
  //        and monthly totals (grouped by YYYY-MM). Must respect the same
  //        ?from= ?to= ?category= filters. Handle money without float drift
  //        and return an empty-but-valid result when nothing matches.

  // Sample so the app boots and you can confirm the repo is wired:
  async ping(): Promise<{ ok: true; count: number }> {
    const count = await this.repo.count();
    return { ok: true, count };
  }
}
