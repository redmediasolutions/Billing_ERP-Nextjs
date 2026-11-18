"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drServicesService } from "../services/dr-services.service";
import type { DrServiceInput } from "../types";

export const drServiceKeys = { all: ["dr", "services"] as const };

export function useDrServices() {
  return useQuery({ queryKey: drServiceKeys.all, queryFn: drServicesService.list });
}

export function useSaveDrService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id: number | null; input: DrServiceInput }) =>
      drServicesService.save(id, input),
    onSuccess: () => qc.invalidateQueries({ queryKey: drServiceKeys.all }),
  });
}

export function useDeleteDrService() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => drServicesService.remove(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: drServiceKeys.all }),
  });
}
