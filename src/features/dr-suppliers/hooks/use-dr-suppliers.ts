"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drSuppliersService } from "../services/dr-suppliers.service";
import type { DrSupplierInput } from "../types";

export const drSupplierKeys = {
  all: ["dr", "suppliers"] as const,
  list: () => [...drSupplierKeys.all, "list"] as const,
  detail: (id: number) => [...drSupplierKeys.all, "detail", id] as const,
};

export function useDrSuppliers() {
  return useQuery({ queryKey: drSupplierKeys.list(), queryFn: drSuppliersService.list });
}

export function useDrSupplierDetail(id: number | null) {
  return useQuery({
    queryKey: drSupplierKeys.detail(id || 0),
    queryFn: () => drSuppliersService.detail(id as number),
    enabled: Boolean(id),
  });
}

export function useSaveDrSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: DrSupplierInput }) =>
      drSuppliersService.save(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: drSupplierKeys.all }),
  });
}

export function useArchiveDrSupplier() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => drSuppliersService.archive(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: drSupplierKeys.all }),
  });
}
