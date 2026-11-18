import { num } from "@/features/dr-clinic/lib/dr-format";

import { drExpensesRepository } from "../repository/dr-expenses.repository";
import type { DrExpenseInput } from "../types";

export const drExpensesService = {
  async categories() {
    return (await drExpensesRepository.categories()).categories || [];
  },
  addCategory: (name: string) => drExpensesRepository.addCategory(name.trim()),
  async list() {
    return (await drExpensesRepository.list()).expenses.map((e) => ({
      ...e,
      amount: num(e.amount),
    }));
  },
  save: (id: number | null, input: DrExpenseInput) =>
    id ? drExpensesRepository.update(id, input) : drExpensesRepository.create(input),
  remove: (id: number) => drExpensesRepository.remove(id),
};
