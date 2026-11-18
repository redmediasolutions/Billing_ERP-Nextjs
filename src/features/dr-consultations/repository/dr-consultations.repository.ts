import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type {
  DrConsultation,
  DrConsultationDetail,
  DrConsultationRow,
  DrConsultationUpdate,
  DrFollowup,
  DrPrescriptionInput,
  DrProcedureInput,
  DrVitalsInput,
} from "../types";

export const drConsultationsRepository = {
  list: () => drGet<{ consultations: DrConsultationRow[] }>("/consultations"),
  get: (id: number) => drGet<DrConsultationDetail>(`/consultations/${id}`),
  followups: (id: number) => drGet<{ followups: DrFollowup[] }>(`/consultations/${id}/followups`),

  /** Starts a draft (or resumes the patient's open draft). */
  start: (patientId: number, appointmentId: number | null) =>
    drSend<{ consultation: DrConsultation; resumed?: boolean }>("POST", "/consultations/start", {
      patient_id: patientId,
      appointment_id: appointmentId,
    }),

  update: (id: number, input: DrConsultationUpdate) =>
    drSend("PUT", `/consultations/${id}`, withNulls({ ...input })),

  addVitals: (id: number, input: DrVitalsInput) =>
    drSend("POST", `/consultations/${id}/vitals`, withNulls({ ...input })),

  addProcedure: (id: number, input: DrProcedureInput) =>
    drSend("POST", `/consultations/${id}/procedures`, withNulls({ ...input })),
  removeProcedure: (procedureId: number) =>
    drSend("DELETE", `/consultation-procedures/${procedureId}`),

  addPrescription: (id: number, input: DrPrescriptionInput) =>
    drSend("POST", `/consultations/${id}/prescriptions`, withNulls({ ...input })),
  removePrescription: (prescriptionId: number) =>
    drSend("DELETE", `/consultation-prescriptions/${prescriptionId}`),

  complete: (id: number) => drSend("PUT", `/consultations/${id}/complete`),
  archive: (id: number) => drSend("PUT", `/consultations/${id}/archive`),

  generateBill: (id: number) =>
    drSend<{ bill_id: number; invoice_number: string }>("POST", `/consultations/${id}/generate-bill`),

  uploadUrl: (id: number, fileName: string, contentType: string) =>
    drSend<{ uploadUrl: string; fileKey: string }>("POST", `/consultations/${id}/upload-url`, {
      fileName,
      contentType,
    }),
  addAttachment: (id: number, input: { file_url: string; file_type: string; title: string }) =>
    drSend("POST", `/consultations/${id}/attachments`, input),
  removeAttachment: (attachmentId: number) =>
    drSend("DELETE", `/consultation-attachments/${attachmentId}`),
};
