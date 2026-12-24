import { HttpErrorResponse } from '@angular/common/http';
import {
  Injectable,
  computed,
  effect,
  inject,
  signal,
} from '@angular/core';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

import {
  Observable,
  Subject,
  catchError,
  debounceTime,
  distinctUntilChanged,
  finalize,
  forkJoin,
  tap,
  throwError,
} from 'rxjs';

import { ApiService } from '../../../core/api.service';

import {
  ApiValidationError,
  CreateExpensePayload,
  EMPTY_EXPENSE_SUMMARY,
  EMPTY_FILTERS,
  Expense,
  ExpenseFilters,
  ExpenseSummary,
  UpdateExpensePayload,
} from '../models/expense.model';

@Injectable({
  providedIn: 'root',
})
export class ExpensesService {
  private readonly api = inject(ApiService);
  private readonly searchInput$ = new Subject<string>();

  private requestId = 0;

  // State signals
  readonly items = signal<Expense[]>([]);
  readonly summary = signal<ExpenseSummary>(EMPTY_EXPENSE_SUMMARY);
  readonly filters = signal<ExpenseFilters>({ ...EMPTY_FILTERS });

  readonly loading = signal(false);
  readonly error = signal<string | null>(null);

  readonly saving = signal(false);
  readonly saveError = signal<string[] | null>(null);

  // Computed values
  readonly hasActiveFilters = computed(() => {
    const f = this.filters();

    return Boolean(
      f.category || f.from || f.to || f.search.trim(),
    );
  });

  readonly total = computed(() => this.summary().total);

  readonly currentMonthTotal = computed(() => {
    const now = new Date();

    const month = `${now.getFullYear()}-${String(
      now.getMonth() + 1,
    ).padStart(2, '0')}`;

    return (
      this.summary().monthly.find((m) => m.month === month)?.total ?? 0
    );
  });

  readonly isEmpty = computed(
    () => !this.loading() && !this.error() && this.items().length === 0,
  );

  constructor() {
    // Debounce search input
    this.searchInput$
      .pipe(
        debounceTime(300),
        distinctUntilChanged(),
        takeUntilDestroyed(),
      )
      .subscribe((search) => {
        this.filters.update((f) => ({
          ...f,
          search,
        }));
      });

    // Automatically reload when filters change
    effect(() => {
      this.filters();
      this.reload();
    });
  }

  // Filter methods
  setCategory(category: ExpenseFilters['category']): void {
    this.filters.update((f) => ({
      ...f,
      category,
    }));
  }

  setFrom(from: string): void {
    this.filters.update((f) => ({
      ...f,
      from,
    }));
  }

  setTo(to: string): void {
    this.filters.update((f) => ({
      ...f,
      to,
    }));
  }

  updateSearch(term: string): void {
    this.searchInput$.next(term);
  }

  clearFilters(): void {
    this.filters.set({ ...EMPTY_FILTERS });
    this.searchInput$.next('');
  }

  // Load expenses and summary
  reload(): void {
    const id = ++this.requestId;

    this.loading.set(true);
    this.error.set(null);

    const params = this.toParams(this.filters());

    forkJoin({
      items: this.api.get<Expense[]>('expenses', params),
      summary: this.api.get<ExpenseSummary>(
        'expenses/summary',
        params,
      ),
    }).subscribe({
      next: ({ items, summary }) => {
        if (id !== this.requestId) return;

        this.items.set(items);
        this.summary.set(summary);
        this.loading.set(false);
      },

      error: (err: HttpErrorResponse) => {
        if (id !== this.requestId) return;

        this.error.set(this.toMessage(err));
        this.loading.set(false);
      },
    });
  }

  // Get one expense
  getById(id: string): Observable<Expense> {
    return this.api.get<Expense>(
      `expenses/${encodeURIComponent(id)}`,
    );
  }

  // Create expense
  create(payload: CreateExpensePayload): Observable<Expense> {
    this.saving.set(true);
    this.saveError.set(null);

    return this.api.post<Expense>('expenses', payload).pipe(
      tap(() => this.reload()),

      catchError((err: HttpErrorResponse) => {
        this.saveError.set(this.toValidationMessages(err));
        return throwError(() => err);
      }),

      finalize(() => this.saving.set(false)),
    );
  }

  // Update expense
  update(
    id: string,
    payload: UpdateExpensePayload,
  ): Observable<Expense> {
    this.saving.set(true);
    this.saveError.set(null);

    return this.api
      .patch<Expense>(
        `expenses/${encodeURIComponent(id)}`,
        payload,
      )
      .pipe(
        tap(() => this.reload()),

        catchError((err: HttpErrorResponse) => {
          this.saveError.set(this.toValidationMessages(err));
          return throwError(() => err);
        }),

        finalize(() => this.saving.set(false)),
      );
  }

  // Delete expense
  remove(id: string): Observable<void> {
    this.saving.set(true);
    this.saveError.set(null);

    return this.api
      .delete<void>(`expenses/${encodeURIComponent(id)}`)
      .pipe(
        tap(() => this.reload()),

        catchError((err: HttpErrorResponse) => {
          this.saveError.set(this.toValidationMessages(err));
          return throwError(() => err);
        }),

        finalize(() => this.saving.set(false)),
      );
  }

  // Convert filters into API query parameters
  private toParams(
    f: ExpenseFilters,
  ): Record<string, string | undefined> {
    return {
      category: f.category || undefined,
      from: f.from || undefined,
      to: f.to || undefined,
      search: f.search.trim() || undefined,
    };
  }

  // Extract validation messages
  private toValidationMessages(
    err: HttpErrorResponse,
  ): string[] {
    const body: unknown = err.error;

    if (
      typeof body === 'object' &&
      body !== null &&
      'message' in body &&
      Array.isArray((body as ApiValidationError).message)
    ) {
      return (body as ApiValidationError).message;
    }

    return [err.message || 'Request failed'];
  }

  // Convert error into readable text
  private toMessage(err: HttpErrorResponse): string {
    return this.toValidationMessages(err).join('; ');
  }
}