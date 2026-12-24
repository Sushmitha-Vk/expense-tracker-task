import { DecimalPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { ExpenseForm } from './expense.form';
import {
  CATEGORY_LABELS,
  CreateExpensePayload,
  Expense,
} from './models/expense.model';
import { ExpensesService } from './services/expenses.service';

@Component({
  selector: 'app-expense-detail',
  standalone: true,
  imports: [DecimalPipe, RouterLink, ExpenseForm],
  changeDetection: ChangeDetectionStrategy.OnPush,

  template: `
    <main class="page">
      <header class="page-header">
        <div>
          <a routerLink="/expenses">← Back to expenses</a>
          <h1>Expense details</h1>
        </div>
      </header>

      @if (loading()) {
        <section class="panel"><p class="muted">Loading expense...</p></section>
      } @else if (notFound()) {
        <section class="panel">
          <h2>Expense not found</h2>
          <p class="muted">It may have been deleted or the link is incorrect.</p>
          <a routerLink="/expenses">Back to expenses</a>
        </section>
      } @else if (error()) {
        <section class="panel">
          <p class="error">Could not load expense: {{ error() }}</p>
          <button type="button" (click)="retry()">Retry</button>
        </section>
      } @else if (expense(); as item) {
        <section class="panel detail-panel">
          <div class="detail-head">
            <div>
              <h2>{{ item.title }}</h2>
              <p class="muted">
                {{ categoryLabels[item.category] }} · {{ item.date }}
              </p>
            </div>
            <strong class="amount">₹{{ item.amount | number:'1.2-2' }}</strong>
          </div>

          @if (item.note) {
            <p class="note">{{ item.note }}</p>
          }

          <p class="muted timestamps">
            Created {{ item.createdAt }} · Updated {{ item.updatedAt }}
          </p>

          <div class="actions">
            <button type="button" (click)="toggleEdit()">
              {{ editing() ? 'Close editor' : 'Edit expense' }}
            </button>
            <button
              type="button"
              class="danger"
              (click)="toggleDeleteConfirm()"
            >
              {{ confirmingDelete() ? 'Cancel delete' : 'Delete expense' }}
            </button>
          </div>

          @if (confirmingDelete()) {
            <div class="confirm" role="alert">
              <p>Delete <strong>{{ item.title }}</strong>? This cannot be undone.</p>

              @if (svc.saveError(); as errors) {
                @if (errors.length) {
                  <ul class="error">
                    @for (message of errors; track message) {
                      <li>{{ message }}</li>
                    }
                  </ul>
                }
              }

              <div class="confirm-actions">
                <button
                  type="button"
                  class="secondary"
                  (click)="confirmingDelete.set(false)"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  class="danger"
                  [disabled]="svc.saving()"
                  (click)="onDelete()"
                >
                  {{ svc.saving() ? 'Deleting...' : 'Yes, delete' }}
                </button>
              </div>
            </div>
          }
        </section>

        @if (editing()) {
          <section class="panel">
            <app-expense-form
              [mode]="'edit'"
              [initial]="item"
              [saving]="svc.saving()"
              [serverErrors]="svc.saveError() ?? []"
              (submitted)="onUpdate($event)"
              (cancelled)="editing.set(false)"
            />
          </section>
        }
      }
    </main>
  `,

  styles: [`
    .page {
      max-width: 1100px;
      margin: 30px auto;
      padding: 0 20px;
      color: #222;
    }

    .page-header { margin-bottom: 24px; }
    .page-header h1 { margin: 8px 0 0; }

    .panel {
      background: white;
      border: 1px solid #e5e5e5;
      border-radius: 10px;
      padding: 20px;
      margin-bottom: 20px;
    }

    .detail-head {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      gap: 16px;
    }

    .detail-head h2 { margin: 0 0 4px; }
    .detail-head p { margin: 0; }
    .amount { font-size: 1.6rem; white-space: nowrap; }
    .note { white-space: pre-wrap; }
    .muted { color: #666; }
    .timestamps { font-size: 0.8rem; }

    .actions { display: flex; gap: 12px; margin-top: 20px; }

    button {
      border: 0;
      border-radius: 6px;
      padding: 10px 16px;
      background: #2563eb;
      color: white;
      cursor: pointer;
    }

    button.secondary { background: #666; }
    button.danger { background: #dc2626; }
    button:disabled { opacity: 0.6; cursor: not-allowed; }

    .confirm {
      margin-top: 16px;
      padding: 14px;
      border: 1px solid #dc2626;
      border-radius: 8px;
      background: #fef2f2;
    }

    .confirm p { margin: 0 0 12px; }
    .confirm-actions { display: flex; gap: 10px; }
    .error { color: #dc2626; font-size: 0.85rem; padding-left: 20px; }
  `],
})
export class ExpenseDetail {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  readonly svc = inject(ExpensesService);

  readonly categoryLabels = CATEGORY_LABELS;

  private readonly params = toSignal(this.route.paramMap, {
    initialValue: this.route.snapshot.paramMap,
  });
  readonly id = computed(() => this.params().get('id') ?? '');

  readonly expense = signal<Expense | null>(null);
  readonly loading = signal(false);
  readonly error = signal<string | null>(null);
  readonly notFound = signal(false);
  readonly editing = signal(false);
  readonly confirmingDelete = signal(false);

  private loadRequestId = 0;

  constructor() {
    // Meaningful effect: load whenever the route :id changes.
    effect(() => {
      const id = this.id();
      if (id) this.load(id);
    });
  }

  retry(): void {
    this.load(this.id());
  }
  toggleDeleteConfirm(): void {
  this.confirmingDelete.update(value => !value);
}

  toggleEdit(): void {
    this.editing.update((value) => !value);
    if (this.editing()) this.confirmingDelete.set(false);
  }

  onUpdate(payload: CreateExpensePayload): void {
    this.svc.update(this.id(), payload).subscribe({
      next: (updated) => {
        this.expense.set(updated);
        this.editing.set(false);
      },
      error: () => undefined, // svc.saveError() displays server validation errors
    });
  }

  onDelete(): void {
    this.svc.remove(this.id()).subscribe({
      next: () => void this.router.navigate(['/expenses']),
      error: () => undefined,
    });
  }

  private load(id: string): void {
    const requestId = ++this.loadRequestId;
    this.loading.set(true);
    this.error.set(null);
    this.notFound.set(false);
    this.expense.set(null);
    this.editing.set(false);
    this.confirmingDelete.set(false);

    this.svc.getById(id).subscribe({
      next: (expense) => {
        if (requestId !== this.loadRequestId) return;
        this.expense.set(expense);
        this.loading.set(false);
      },
      error: (err: HttpErrorResponse) => {
        if (requestId !== this.loadRequestId) return;
        if (err.status === 404) {
          this.notFound.set(true);
        } else {
          this.error.set(err.message || 'Request failed');
        }
        this.loading.set(false);
      },
    });
  }
}