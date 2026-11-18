import { drAppointmentsRepository } from "@/features/dr-appointments/repository/dr-appointments.repository";
import { uploadToSignedUrl } from "@/features/dr-clinic/lib/dr-api";
import { num } from "@/features/dr-clinic/lib/dr-format";

import { drConsultationsRepository } from "../repository/dr-consultations.repository";
import type {
  DrConsultation,
  DrConsultationUpdate,
  DrPrescriptionInput,
  DrProcedureInput,
  DrVitalsInput,
} from "../types";

export const drConsultationsService = {
  async list() {
    return (await drConsultationsRepository.list()).consultations || [];
  },

  async get(id: number) {
    const d = await drConsultationsRepository.get(id);
    return {
      ...d,
      vitals: d.vitals || [],
      procedures: (d.procedures || []).map((p) => ({
        ...p,
        price: num(p.price),
        total: num(p.total),
        quantity: num(p.quantity),
      })),
      prescriptions: d.prescriptions || [],
      attachments: d.attachments || [],
    };
  },

  async followups(id: number) {
    return (await drConsultationsRepository.followups(id)).followups || [];
  },

  /**
   * Opens the patient's in-progress consultation if there is one, otherwise
   * starts a new one (sir's /consultations/start always creates a new row).
   */
  async start(patientId: number, appointmentId: number | null = null) {
    const open = ((await drConsultationsRepository.list()).consultations || []).find(
      (c) => c.patient_id === patientId && c.status !== "completed" && !c.bill_id
    );
    if (open) return open as DrConsultation;
    return (await drConsultationsRepository.start(patientId, appointmentId)).consultation;
  },

  update: (id: number, input: DrConsultationUpdate) => drConsultationsRepository.update(id, input),
  addVitals: (id: number, input: DrVitalsInput) => drConsultationsRepository.addVitals(id, input),
  addProcedure: (id: number, input: DrProcedureInput) =>
    drConsultationsRepository.addProcedure(id, input),
  removeProcedure: (id: number) => drConsultationsRepository.removeProcedure(id),
  addPrescription: (id: number, input: DrPrescriptionInput) =>
    drConsultationsRepository.addPrescription(id, input),
  removePrescription: (id: number) => drConsultationsRepository.removePrescription(id),
  complete: (id: number) => drConsultationsRepository.complete(id),
  archive: (id: number) => drConsultationsRepository.archive(id),
  generateBill: (id: number) => drConsultationsRepository.generateBill(id),

  /**
   * Follow-up visit = an appointment linked to the consultation (that is
   * what GET /consultations/:id/followups lists).
   */
  addFollowup: (c: DrConsultation, datetimeInput: string, notes: string) =>
    drAppointmentsRepository.create({
      patient_id: c.patient_id,
      doctor_name: c.doctor_name || "",
      appointment_datetime: datetimeInput,
      reason: "Follow-up",
      notes,
      appointment_type: "followup",
      consultation_id: c.id,
    }),

  async attach(id: number, file: File, title: string) {
    const type = file.type || "application/octet-stream";
    const { uploadUrl, fileKey } = await drConsultationsRepository.uploadUrl(id, file.name, type);
    await uploadToSignedUrl(uploadUrl, file);
    await drConsultationsRepository.addAttachment(id, {
      file_url: fileKey,
      file_type: file.name.split(".").pop()?.toLowerCase() || type,
      title: title.trim() || file.name,
    });
  },
  removeAttachment: (id: number) => drConsultationsRepository.removeAttachment(id),
};
