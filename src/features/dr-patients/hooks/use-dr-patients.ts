"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drPatientsService } from "../services/dr-patients.service";
import type { DrPatientInput } from "../types";

export const drPatientKeys = {
  all: ["dr", "patients"] as const,
};

export function useDrPatients() {
  return useQuery({ queryKey: drPatientKeys.all, queryFn: drPatientsService.list });
}

/** active (not archived) patients, for pickers */
export function useDrActivePatients() {
  const query = useDrPatients();
  return { ...query, data: (query.data || []).filter((p) => !p.is_archived) };
}

export function useSaveDrPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ id, input }: { id?: number; input: DrPatientInput }) =>
      id ? drPatientsService.update(id, input) : drPatientsService.create(input),
    onSuccess: () => qc.invalidateQueries({ queryKey: drPatientKeys.all }),
  });
}

export function useArchiveDrPatient() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (id: number) => drPatientsService.archive(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: drPatientKeys.all }),
  });
}
