import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type { DrExpense, DrExpenseCategory, DrExpenseInput } from "../types";

export const drExpensesRepository = {
  categories: () => drGet<{ categories: DrExpenseCategory[] }>("/expense-categories"),
  addCategory: (name: string) =>
    drSend<{ id?: number; category_id?: number }>("POST", "/expense-categories", { name }),
  list: () => drGet<{ expenses: DrExpense[] }>("/expenses"),
  create: (input: DrExpenseInput) => drSend("POST", "/expenses", withNulls({ ...input })),
  update: (id: number, input: DrExpenseInput) =>
    drSend("PUT", `/expenses/${id}`, withNulls({ ...input })),
  remove: (id: number) => drSend("DELETE", `/expenses/${id}`),
};
