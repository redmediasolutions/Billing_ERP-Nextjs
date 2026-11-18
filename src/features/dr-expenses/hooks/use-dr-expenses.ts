"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drClinicKeys } from "@/features/dr-clinic/hooks/use-dr-clinic";

import { drExpensesService } from "../services/dr-expenses.service";
import type { DrExpenseInput } from "../types";

export const drExpenseKeys = {
  all: ["dr", "expenses"] as const,
  list: () => [...drExpenseKeys.all, "list"] as const,
  categories: () => [...drExpenseKeys.all, "categories"] as const,
};

export function useDrExpenses() {
  return useQuery({ queryKey: drExpenseKeys.list(), queryFn: drExpensesService.list });
}

export function useDrExpenseCategories() {
  return useQuery({ queryKey: drExpenseKeys.categories(), queryFn: drExpensesService.categories });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: drExpenseKeys.all });
    qc.invalidateQueries({ queryKey: drClinicKeys.dashboard() });
  };
}

export function useSaveDrExpense() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: DrExpenseInput }) =>
      drExpensesService.save(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteDrExpense() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => drExpensesService.remove(id), onSuccess: invalidate });
}

export function useAddDrExpenseCategory() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (name: string) => drExpensesService.addCategory(name),
    onSuccess: invalidate,
  });
}
