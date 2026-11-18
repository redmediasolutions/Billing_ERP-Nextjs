"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { drClinicKeys } from "@/features/dr-clinic/hooks/use-dr-clinic";

import { drConsultationsService as svc } from "../services/dr-consultations.service";
import type {
  DrConsultation,
  DrConsultationUpdate,
  DrPrescriptionInput,
  DrProcedureInput,
  DrVitalsInput,
} from "../types";

export const drConsultationKeys = {
  all: ["dr", "consultations"] as const,
  list: () => [...drConsultationKeys.all, "list"] as const,
  detail: (id: number) => [...drConsultationKeys.all, "detail", id] as const,
  followups: (id: number) => [...drConsultationKeys.all, "followups", id] as const,
};

export function useDrConsultations() {
  return useQuery({ queryKey: drConsultationKeys.list(), queryFn: svc.list });
}

export function useDrConsultation(id: number) {
  return useQuery({
    queryKey: drConsultationKeys.detail(id),
    queryFn: () => svc.get(id),
    enabled: id > 0,
  });
}

export function useDrConsultationFollowups(id: number) {
  return useQuery({
    queryKey: drConsultationKeys.followups(id),
    queryFn: () => svc.followups(id),
    enabled: id > 0,
  });
}

function useInvalidate() {
  const qc = useQueryClient();
  return () => {
    qc.invalidateQueries({ queryKey: drConsultationKeys.all });
    qc.invalidateQueries({ queryKey: ["dr", "appointments"] });
    qc.invalidateQueries({ queryKey: ["dr", "billing"] });
    qc.invalidateQueries({ queryKey: drClinicKeys.dashboard() });
  };
}

export function useStartDrConsultation() {
  const invalidate = useInvalidate();
  return useMutation({
    mutationFn: ({ patientId, appointmentId }: { patientId: number; appointmentId?: number | null }) =>
      svc.start(patientId, appointmentId ?? null),
    onSuccess: invalidate,
  });
}

/** All edits on one consultation screen */
export function useDrConsultationActions(id: number) {
  const invalidate = useInvalidate();
  const m = <A,>(fn: (a: A) => Promise<unknown>) => ({ mutationFn: fn, onSuccess: invalidate });

  return {
    update: useMutation(m((input: DrConsultationUpdate) => svc.update(id, input))),
    vitals: useMutation(m((input: DrVitalsInput) => svc.addVitals(id, input))),
    addProcedure: useMutation(m((input: DrProcedureInput) => svc.addProcedure(id, input))),
    removeProcedure: useMutation(m((pid: number) => svc.removeProcedure(pid))),
    addPrescription: useMutation(m((input: DrPrescriptionInput) => svc.addPrescription(id, input))),
    removePrescription: useMutation(m((pid: number) => svc.removePrescription(pid))),
    complete: useMutation(m(() => svc.complete(id))),
    archive: useMutation(m(() => svc.archive(id))),
    generateBill: useMutation({ mutationFn: () => svc.generateBill(id), onSuccess: invalidate }),
    followup: useMutation(
      m((a: { consultation: DrConsultation; datetime: string; notes: string }) =>
        svc.addFollowup(a.consultation, a.datetime, a.notes)
      )
    ),
    attach: useMutation(m((a: { file: File; title: string }) => svc.attach(id, a.file, a.title))),
    removeAttachment: useMutation(m((aid: number) => svc.removeAttachment(aid))),
  };
}
