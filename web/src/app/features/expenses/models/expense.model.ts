
/** Expense categories supported by the backend. */
export const EXPENSE_CATEGORIES = [
  'food',
  'transport',
  'bills',
  'shopping',
  'other',
] as const;

export type ExpenseCategory =
  (typeof EXPENSE_CATEGORIES)[number];

export const CATEGORY_LABELS: Record<ExpenseCategory, string> = {
  food: 'Food',
  transport: 'Transport',
  bills: 'Bills',
  shopping: 'Shopping',
  other: 'Other',
};

/** Represents one expense from the API. */
export interface Expense {
  id: string;
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note: string | null;
  createdAt: string;
  updatedAt: string;
}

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

/** Filters used by list and summary APIs. */
export interface ExpenseFilters {
  category: ExpenseCategory | '';
  from: string;
  to: string;
  search: string;
}

export interface CreateExpensePayload {
  title: string;
  amount: number;
  category: ExpenseCategory;
  date: string;
  note?: string | null;
}

export type UpdateExpensePayload =
  Partial<CreateExpensePayload>;

export interface ApiValidationError {
  statusCode: number;
  message: string[];
  error?: string;
}

export const EMPTY_FILTERS: ExpenseFilters = {
  category: '',
  from: '',
  to: '',
  search: '',
};

export const EMPTY_EXPENSE_SUMMARY: ExpenseSummary = {
  total: 0,
  count: 0,
  byCategory: [],
  monthly: [],
};
