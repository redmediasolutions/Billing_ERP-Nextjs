export interface DrExpenseCategory {
  id: number;
  name: string;
}

export interface DrExpense {
  id: number;
  category_id: number | null;
  category_name: string | null;
  title: string;
  amount: string | number;
  expense_date: string;
  notes: string | null;
  expense_number: string | null;
  created_at: string;
}

export interface DrExpenseInput {
  title: string;
  amount: number;
  category_id: number | null;
  expense_date: string;
  notes: string;
}
