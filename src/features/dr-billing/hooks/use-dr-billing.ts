"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drClinicKeys } from "@/features/dr-clinic/hooks/use-dr-clinic";

import { drBillingService } from "../services/dr-billing.service";
import type { DrBillInput, DrPaymentInput } from "../types";

export const drBillingKeys = {
  all: ["dr", "billing"] as const,
  list: () => [...drBillingKeys.all, "list"] as const,
  detail: (id: number) => [...drBillingKeys.all, "detail", id] as const,
  next: () => [...drBillingKeys.all, "next-number"] as const,
};

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: drBillingKeys.all });
    qc.invalidateQueries({ queryKey: drClinicKeys.dashboard() });
    qc.invalidateQueries({ queryKey: ["dr", "medicines"] });
    qc.invalidateQueries({ queryKey: ["dr", "patients"] });
  };
}

export function useDrInvoices() {
  return useQuery({ queryKey: drBillingKeys.list(), queryFn: drBillingService.list });
}

export function useDrInvoice(id: number | null) {
  return useQuery({
    queryKey: drBillingKeys.detail(id || 0),
    queryFn: () => drBillingService.get(id as number),
    enabled: Boolean(id && id > 0),
  });
}

export function useDrNextInvoiceNumber(enabled = true) {
  return useQuery({ queryKey: drBillingKeys.next(), queryFn: drBillingService.nextNumber, enabled });
}

export function useSaveDrBill() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: DrBillInput }) =>
      drBillingService.save(id, input),
    onSuccess: invalidate,
  });
}

export function useDrBillPayment() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, payments, total }: { id: number; payments: DrPaymentInput[]; total: number }) =>
      drBillingService.pay(id, payments, total),
    onSuccess: invalidate,
  });
}

export function useSendDrInvoiceWhatsapp() {
  return useMutation({ mutationFn: (id: number) => drBillingService.sendWhatsapp(id) });
}
