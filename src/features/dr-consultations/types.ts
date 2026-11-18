export interface DrConsultationRow {
  id: number;
  patient_id: number;
  bill_id: number | null;
  consultation_number: string;
  consultation_date: string;
  chief_complaint: string | null;
  diagnosis: string | null;
  status: "draft" | "completed" | string;
  updated_at: string | null;
  patient_name: string | null;
  patient_phone: string | null;
  doctor_name: string | null;
  consultation_fee: string | number | null;
}

export interface DrConsultation extends DrConsultationRow {
  doctor_id: number | null;
  appointment_id: number | null;
  symptoms: string | null;
  notes: string | null;
  follow_up_required: number;
  follow_up_date: string | null;
  follow_up_notes: string | null;
  bill_generated: number;
  completed_at: string | null;
  gender: string | null;
  dob: string | null;
}

export interface DrVitals {
  id: number;
  height: string | null;
  weight: string | null;
  blood_pressure: string | null;
  pulse: string | null;
  temperature: string | null;
  oxygen_saturation: string | null;
  bmi: string | null;
  notes: string | null;
  created_at: string;
}

export interface DrProcedure {
  id: number;
  service_id: number | null;
  procedure_name: string;
  quantity: number;
  price: string | number;
  total: string | number;
  notes: string | null;
}

export interface DrPrescription {
  id: number;
  medicine_id: number | null;
  medicine_name: string;
  dosage: string | null;
  frequency: string | null;
  duration: string | null;
  instructions: string | null;
}

export interface DrAttachment {
  id: number;
  file_key: string; // S3 key - open it through POST /files/view-url
  file_type: string | null;
  title: string | null;
  created_at: string;
}

/**
 * Follow-ups of a consultation are appointments linked to it
 * (GET /consultations/:id/followups reads dr_appointments by consultation_id).
 */
export type DrFollowup = import("@/features/dr-appointments/types").DrAppointment & {
  consultation_id?: number | null;
  appointment_type?: string | null;
};

export interface DrConsultationDetail {
  consultation: DrConsultation;
  vitals: DrVitals[];
  procedures: DrProcedure[];
  prescriptions: DrPrescription[];
  attachments: DrAttachment[];
}

export interface DrConsultationUpdate {
  chief_complaint: string;
  symptoms: string;
  diagnosis: string;
  notes: string;
  consultation_fee: number | null;
}

export interface DrVitalsInput {
  blood_pressure: string;
  pulse: string;
  temperature: string;
  oxygen_saturation: string;
  weight: string;
  height: string;
  bmi: string;
  notes: string;
}

export interface DrProcedureInput {
  service_id: number | null;
  procedure_name: string;
  quantity: number;
  price: number;
  total: number;
  notes: string;
}

export interface DrPrescriptionInput {
  medicine_id: number | null;
  medicine_name: string;
  dosage: string;
  frequency: string;
  duration: string;
  instructions: string;
}
