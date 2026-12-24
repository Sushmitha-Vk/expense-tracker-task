
import {
  ChangeDetectionStrategy,
  Component,
  computed,
  effect,
  inject,
  input,
  output,
} from '@angular/core';

import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators,
} from '@angular/forms';

import {
  CATEGORY_LABELS,
  CreateExpensePayload,
  EXPENSE_CATEGORIES,
  Expense,
  ExpenseCategory,
} from './models/expense.model';

// Today's date
function todayUtc(): string {
  return new Date().toISOString().slice(0, 10);
}

// Validate real calendar date
export function isoCalendarDate(
  control: AbstractControl,
): ValidationErrors | null {
  const value: unknown = control.value;

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  const parsed = new Date(`${value}T00:00:00Z`);

  return !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
    ? null
    : { isoCalendarDate: true };
}

// Prevent future dates
export function notFutureDate(
  control: AbstractControl,
): ValidationErrors | null {
  const value: unknown = control.value;

  if (
    typeof value !== 'string' ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return null;
  }

  return value <= todayUtc()
    ? null
    : { notFutureDate: true };
}

// Maximum two decimal places
export function maxTwoDecimals(
  control: AbstractControl,
): ValidationErrors | null {
  const value: unknown = control.value;

  if (value === null || value === undefined || value === '') {
    return null;
  }

  return /^\d+(\.\d{1,2})?$/.test(String(value))
    ? null
    : { maxTwoDecimals: true };
}

@Component({
  selector: 'app-expense-form',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [ReactiveFormsModule],

  template: `
    <form
  [formGroup]="form"
  (ngSubmit)="submit()"
  [attr.aria-busy]="saving()"
  novalidate
>

      <h3>{{ heading() }}</h3>

      <div class="form-grid">

        <!-- Title -->
        <label>
          Title

          <input
            type="text"
            formControlName="title"
            placeholder="e.g. Lunch"
          />

          @if (form.controls.title.touched && form.controls.title.invalid) {
            <small class="error">
              @if (form.controls.title.hasError('required')) {
                Title is required.
              } @else {
                Title must be 2–100 characters.
              }
            </small>
          }
        </label>

        <!-- Amount -->
        <label>
          Amount

          <input
            type="number"
            formControlName="amount"
            step="0.01"
            min="0.01"
          />

          @if (form.controls.amount.touched && form.controls.amount.invalid) {
            <small class="error">
              @if (form.controls.amount.hasError('required')) {
                Amount is required.
              } @else if (form.controls.amount.hasError('min')) {
                Amount must be greater than 0.
              } @else {
                Use at most 2 decimal places.
              }
            </small>
          }
        </label>

        <!-- Category -->
        <label>
          Category

          <select formControlName="category">
            @for (cat of categories; track cat) {
              <option [value]="cat">
                {{ categoryLabels[cat] }}
              </option>
            }
          </select>

          @if (form.controls.category.touched && form.controls.category.invalid) {
            <small class="error">
              Category is required.
            </small>
          }
        </label>

        <!-- Date -->
        <label>
          Date

          <input
            type="date"
            formControlName="date"
          />

          @if (form.controls.date.touched && form.controls.date.invalid) {
            <small class="error">
              @if (form.controls.date.hasError('notFutureDate')) {
                Date cannot be in the future.
              } @else if (form.controls.date.hasError('required')) {
                Date is required.
              } @else {
                Enter a valid ISO date (YYYY-MM-DD).
              }
            </small>
          }
        </label>

        <!-- Note -->
        <label class="full">
          Note (optional)

          <textarea
            formControlName="note"
            rows="2"
            maxlength="500"
          ></textarea>

          @if (form.controls.note.touched && form.controls.note.hasError('maxlength')) {
            <small class="error">
              Note must not exceed 500 characters.
            </small>
          }
        </label>

      </div>

      <!-- Server errors -->
      @if (serverErrors().length) {
        <ul class="server-errors" role="alert">
          @for (message of serverErrors(); track message) {
            <li>{{ message }}</li>
          }
        </ul>
      }

      <!-- Buttons -->
      <div class="form-actions">

        <button type="submit" [disabled]="saving()">
          {{ saving() ? 'Saving...' : submitLabel() }}
        </button>

        @if (mode() === 'edit') {
          <button
            type="button"
            class="secondary"
            (click)="cancelled.emit()"
          >
            Cancel
          </button>
        }

      </div>

    </form>
  `,

  styles: `
    .form-grid {
      display: grid;
      grid-template-columns: repeat(2, minmax(0, 1fr));
      gap: 12px;
    }

    label {
      display: flex;
      flex-direction: column;
      gap: 4px;
      font-size: 0.9rem;
    }

    label.full {
      grid-column: 1 / -1;
    }

    input,
    select,
    textarea {
      font: inherit;
      padding: 8px;
      border: 1px solid var(--border, #e3e6ec);
      border-radius: 6px;
      background: #fff;
    }

    .error,
    .server-errors {
      color: var(--danger, #9e2b25);
      font-size: 0.82rem;
    }

    .server-errors {
      margin: 10px 0;
      padding-left: 20px;
    }

    .form-actions {
      display: flex;
      gap: 8px;
      margin-top: 12px;
    }

    @media (max-width: 600px) {
      .form-grid {
        grid-template-columns: 1fr;
      }
    }
  `,
})
export class ExpenseForm {
  private readonly fb = inject(FormBuilder);

  // Expose category constants to template
  readonly categories = EXPENSE_CATEGORIES;
  readonly categoryLabels = CATEGORY_LABELS;

  // Inputs
  readonly mode = input<'create' | 'edit'>('create');
  readonly initial = input<Expense | undefined>();
  readonly saving = input(false);
  readonly serverErrors = input<readonly string[]>([]);

  // Outputs
  readonly submitted = output<CreateExpensePayload>();
  readonly cancelled = output<void>();

  // Dynamic heading
  readonly heading = computed(() =>
    this.mode() === 'edit'
      ? 'Edit expense'
      : 'Add expense',
  );

  readonly submitLabel = computed(() =>
    this.mode() === 'edit'
      ? 'Save changes'
      : 'Add expense',
  );

  // Reactive form
  readonly form = this.fb.nonNullable.group({
    title: [
      '',
      [
        Validators.required,
        Validators.minLength(2),
        Validators.maxLength(100),
      ],
    ],

    amount: [
      0,
      [
        Validators.required,
        Validators.min(0.01),
        maxTwoDecimals,
      ],
    ],

    category: [
      'food' as ExpenseCategory,
      [Validators.required],
    ],

    date: [
      todayUtc(),
      [
        Validators.required,
        Validators.pattern(/^\d{4}-\d{2}-\d{2}$/),
        isoCalendarDate,
        notFutureDate,
      ],
    ],

    note: [
      '',
      [Validators.maxLength(500)],
    ],
  });

  constructor() {
    // Load existing expense in edit mode
    effect(() => {
      const expense = this.initial();

      if (!expense) return;

      this.form.patchValue({
        title: expense.title,
        amount: expense.amount,
        category: expense.category,
        date: expense.date,
        note: expense.note ?? '',
      });
    });
  }

  // Submit form
  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    const raw = this.form.getRawValue();

    this.submitted.emit({
      title: raw.title.trim(),
      amount: raw.amount,
      category: raw.category,
      date: raw.date,
      note: raw.note.trim() || null,
    });
  }
}