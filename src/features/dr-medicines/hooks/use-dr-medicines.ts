"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drMedicinesService } from "../services/dr-medicines.service";
import type { DrBatchInput, DrMedicineInput } from "../types";

export const drMedicineKeys = {
  all: ["dr", "medicines"] as const,
};

export function useDrMedicines() {
  return useQuery({ queryKey: drMedicineKeys.all, queryFn: drMedicinesService.list });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: drMedicineKeys.all });
}

export function useCreateDrMedicine() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: DrMedicineInput) => drMedicinesService.create(input),
    onSuccess: invalidate,
  });
}

export function useSaveDrBatch() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({
      medicineId,
      batchId,
      input,
    }: {
      medicineId: number;
      batchId?: number;
      input: DrBatchInput;
    }) =>
      batchId
        ? drMedicinesService.updateBatch(batchId, input)
        : drMedicinesService.addBatch(medicineId, input),
    onSuccess: invalidate,
  });
}

export function useAdjustDrStock() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ batchId, type, quantity }: { batchId: number; type: "add" | "deduct"; quantity: number }) =>
      drMedicinesService.adjustStock(batchId, type, quantity),
    onSuccess: invalidate,
  });
}
