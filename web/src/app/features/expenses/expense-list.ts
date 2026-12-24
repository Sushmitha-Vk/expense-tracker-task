import { DecimalPipe, DatePipe } from '@angular/common';
import { ChangeDetectionStrategy, Component, inject, signal } from '@angular/core';
import { RouterLink } from '@angular/router';

import { ExpenseForm } from './expense.form';
import { ExpensesService } from './services/expenses.service';

import {
  CATEGORY_LABELS,
  EXPENSE_CATEGORIES,
  ExpenseCategory,
  CreateExpensePayload,
} from './models/expense.model';

@Component({
  selector: 'app-expense-list',
  standalone: true,
  imports: [DecimalPipe, DatePipe, RouterLink, ExpenseForm],
  changeDetection: ChangeDetectionStrategy.OnPush,

  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <p class="eyebrow">PERSONAL FINANCE</p>
          <h1>Expense Tracker</h1>
          <p>Track and manage your daily expenses.</p>
        </div>

        <button type="button" (click)="toggleCreate()">
          {{ showCreate() ? 'Close form' : '+ Add Expense' }}
        </button>
      </header>

      @if (showCreate()) {
        <section class="panel">
          <app-expense-form
            mode="create"
            [saving]="svc.saving()"
            [serverErrors]="svc.saveError() ?? []"
            (submitted)="onCreate($event)"
            (cancelled)="showCreate.set(false)"
          />
        </section>
      }

      <section class="summary-grid">
        <article class="panel">
          <p>Total expenses</p>
          <h2>₹{{ svc.total() | number:'1.2-2' }}</h2>
        </article>

        <article class="panel">
          <p>This month</p>
          <h2>₹{{ svc.currentMonthTotal() | number:'1.2-2' }}</h2>
        </article>

        <article class="panel">
          <p>Number of expenses</p>
          <h2>{{ svc.items().length }}</h2>
        </article>
      </section>

      <section class="panel">
        <h2>Category summary</h2>

        @if (svc.summary().byCategory.length === 0) {
          <p>No category data available.</p>
        } @else {
          @for (item of svc.summary().byCategory; track item.category) {
            <div class="category-row">
              <div class="category-heading">
                <span>{{ categoryLabels[item.category] }}</span>
                <span>
                  ₹{{ item.total | number:'1.2-2' }}
                  ({{ item.percentage }}%)
                </span>
              </div>

              <div class="progress">
                <div
                  class="progress-fill"
                  [style.width.%]="item.percentage"
                ></div>
              </div>
            </div>
          }
        }
      </section>

      <section class="panel">
        <h2>Monthly summary</h2>

        @if (svc.summary().monthly.length === 0) {
          <p>No monthly data available.</p>
        } @else {
          @for (item of svc.summary().monthly; track item.month) {
            <div class="monthly-row">
              <span>{{ item.month }}</span>
              <strong>₹{{ item.total | number:'1.2-2' }}</strong>
            </div>
          }
        }
      </section>

      <section class="panel">
        <h2>Expenses</h2>

        <div class="filters">
          <input
            #searchBox
            type="search"
            placeholder="Search expenses..."
            [value]="svc.filters().search"
            (input)="svc.updateSearch(searchBox.value)"
          />

          <select
            #categoryBox
            [value]="svc.filters().category"
            (change)="onCategory(categoryBox.value)"
          >
            <option value="">All categories</option>
            @for (category of categories; track category) {
              <option [value]="category">
                {{ categoryLabels[category] }}
              </option>
            }
          </select>

          <label>
            From
            <input
              #fromBox
              type="date"
              [value]="svc.filters().from"
              (change)="svc.setFrom(fromBox.value)"
            />
          </label>

          <label>
            To
            <input
              #toBox
              type="date"
              [value]="svc.filters().to"
              (change)="svc.setTo(toBox.value)"
            />
          </label>

          <button type="button" class="secondary" (click)="clearFilters()">
            Clear filters
          </button>
        </div>

        @if (svc.loading()) {
          <p>Loading expenses...</p>
        } @else if (svc.error()) {
          <p class="error">{{ svc.error() }}</p>
          <button type="button" (click)="svc.reload()">Retry</button>
        } @else if (svc.items().length === 0) {
          <p>No expenses found. Add an expense to get started.</p>
        } @else {
          <div class="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Amount</th>
                  <th>Category</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>

              <tbody>
                @for (expense of svc.items(); track expense.id) {
                  <tr>
                    <td>{{ expense.title }}</td>
                    <td>₹{{ expense.amount | number:'1.2-2' }}</td>
                    <td>{{ categoryLabels[expense.category] }}</td>
                    <td>{{ expense.date | date:'mediumDate' }}</td>
                    <td>
                      <a [routerLink]="['/expenses', expense.id]">
                        View
                      </a>
                    </td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        }
      </section>
    </main>
  `,

  styles: [`
    .page {
      max-width: 1100px;
      margin: 30px auto;
      padding: 0 20px;
      color: #222;
    }

    .page-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      gap: 16px;
      margin-bottom: 24px;
    }

    .eyebrow {
      color: #666;
      font-size: 12px;
      letter-spacing: 1px;
    }

    .summary-grid {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 16px;
    }

    .panel {
      background: white;
      border: 1px solid #e5e5e5;
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 20px;
    }

    .panel h2 {
      margin-top: 0;
    }

    button {
      border: 0;
      border-radius: 6px;
      padding: 10px 16px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    .secondary {
      background: #666;
    }

    .filters {
      display: flex;
      flex-wrap: wrap;
      gap: 12px;
      margin: 16px 0;
      align-items: center;
    }

    input, select {
      padding: 9px;
      border: 1px solid #ccc;
      border-radius: 6px;
    }

    .category-row {
      margin: 16px 0;
    }

    .category-heading,
    .monthly-row {
      display: flex;
      justify-content: space-between;
      gap: 12px;
      margin-bottom: 8px;
    }

    .progress {
      height: 9px;
      background: #eee;
      border-radius: 10px;
      overflow: hidden;
    }

    .progress-fill {
      height: 100%;
      background: #2563eb;
    }

    .monthly-row {
      padding: 10px 0;
      border-bottom: 1px solid #eee;
    }

    .table-wrapper {
      overflow-x: auto;
    }

    table {
      width: 100%;
      border-collapse: collapse;
      text-align: left;
    }

    th, td {
      padding: 12px;
      border-bottom: 1px solid #eee;
    }

    .error {
      color: #dc2626;
    }

    @media (max-width: 650px) {
      .summary-grid {
        grid-template-columns: 1fr;
      }

      .page-header {
        align-items: flex-start;
        flex-direction: column;
      }
    }
  `],
})
export class ExpenseList {
  readonly svc = inject(ExpensesService);

  readonly showCreate = signal(false);
  readonly categories = EXPENSE_CATEGORIES;
  readonly categoryLabels = CATEGORY_LABELS;

  toggleCreate(): void {
    this.showCreate.update(value => !value);
  }

  onCategory(value: string): void {
    const category = EXPENSE_CATEGORIES.includes(value as ExpenseCategory)
      ? (value as ExpenseCategory)
      : '';

    this.svc.setCategory(category);
  }

  onCreate(payload: CreateExpensePayload): void {
    this.svc.create(payload).subscribe({
      next: () => this.showCreate.set(false),
      error: () => undefined,
    });
  }

  clearFilters(): void {
    this.svc.clearFilters();
  }
}