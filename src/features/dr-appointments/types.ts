export const DR_APPOINTMENT_STATUSES = [
  "scheduled",
  "confirmed",
  "completed",
  "cancelled",
  "no_show",
] as const;

export type DrAppointmentStatus = (typeof DR_APPOINTMENT_STATUSES)[number];

export interface DrAppointment {
  id: number;
  patient_id?: number | null;
  patient_name: string | null;
  phone?: string | null;
  doctor_name: string | null;
  appointment_datetime: string;
  reason: string | null;
  notes: string | null;
  status: DrAppointmentStatus | string;
  archived_at?: string | null;
}

export interface DrAppointmentInput {
  patient_id: number | null;
  doctor_name: string;
  appointment_datetime: string; // datetime-local value
  reason: string;
  notes: string;
  appointment_type: string;
  consultation_id: number | null;
}
