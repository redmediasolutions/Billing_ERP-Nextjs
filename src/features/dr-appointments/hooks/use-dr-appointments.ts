"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drClinicKeys } from "@/features/dr-clinic/hooks/use-dr-clinic";

import {
  drAppointmentsService,
  type DrAppointmentView,
} from "../services/dr-appointments.service";
import type { DrAppointmentInput } from "../types";

export const drAppointmentKeys = {
  all: ["dr", "appointments"] as const,
  list: (view: DrAppointmentView) => [...drAppointmentKeys.all, view] as const,
};

export function useDrAppointments(view: DrAppointmentView) {
  return useQuery({
    queryKey: drAppointmentKeys.list(view),
    queryFn: () => drAppointmentsService.list(view),
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: drAppointmentKeys.all });
    qc.invalidateQueries({ queryKey: drClinicKeys.dashboard() });
    qc.invalidateQueries({ queryKey: ["dr", "consultations"] });
  };
}

export function useCreateDrAppointment() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: (input: DrAppointmentInput) => drAppointmentsService.create(input),
    onSuccess: invalidate,
  });
}

export function useDrAppointmentStatus() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, status }: { id: number; status: string }) =>
      drAppointmentsService.setStatus(id, status),
    onSuccess: invalidate,
  });
}

export function useArchiveDrAppointment() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ id, restore }: { id: number; restore?: boolean }) =>
      restore ? drAppointmentsService.restore(id) : drAppointmentsService.archive(id),
    onSuccess: invalidate,
  });
}
