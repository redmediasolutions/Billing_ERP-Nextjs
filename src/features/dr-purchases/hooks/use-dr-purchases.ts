"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drPurchasesService } from "../services/dr-purchases.service";
import type { DrPurchaseInput, DrPurchasePaymentInput } from "../types";

export const drPurchaseKeys = {
  all: ["dr", "purchases"] as const,
  list: () => [...drPurchaseKeys.all, "list"] as const,
  summary: () => [...drPurchaseKeys.all, "summary"] as const,
  detail: (id: number) => [...drPurchaseKeys.all, "detail", id] as const,
};

export function useDrPurchases() {
  return useQuery({ queryKey: drPurchaseKeys.list(), queryFn: drPurchasesService.list });
}

export function useDrPurchaseSummary() {
  return useQuery({ queryKey: drPurchaseKeys.summary(), queryFn: drPurchasesService.summary });
}

export function useDrPurchase(id: number | null) {
  return useQuery({
    queryKey: drPurchaseKeys.detail(id || 0),
    queryFn: () => drPurchasesService.get(id as number),
    enabled: Boolean(id),
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: drPurchaseKeys.all });
    qc.invalidateQueries({ queryKey: ["dr", "suppliers"] });
  };
}

export function useSaveDrPurchase() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: DrPurchaseInput }) =>
      drPurchasesService.save(id, input),
    onSuccess: invalidate,
  });
}

export function useDeleteDrPurchase() {
  const invalidate = useInvalidate();
  return useMutation({ mutationFn: (id: number) => drPurchasesService.remove(id), onSuccess: invalidate });
}

export function useDrPurchasePayment() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number; input: DrPurchasePaymentInput }) =>
      drPurchasesService.pay(id, input),
    onSuccess: invalidate,
  });
}

export function useDrPurchaseAttachment() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: async (args: { id: number; file: File } | { removeId: number }) => {
      if ("removeId" in args) await drPurchasesService.removeAttachment(args.removeId);
      else await drPurchasesService.attach(args.id, args.file);
    },
    onSuccess: invalidate,
  });
}
