export const DR_ENQUIRY_STATUSES = ["new", "followup", "converted", "closed"] as const;
export const DR_ENQUIRY_SOURCES = ["walkin", "instagram", "facebook", "google", "whatsapp", "reference"] as const;
export const DR_ENQUIRY_PRIORITIES = ["low", "medium", "high"] as const;

export interface DrEnquiry {
  id: number;
  patient_id: number;
  patient_name: string | null;
  patient_phone: string | null;
  enquiry_for: string | null;
  source: string | null;
  notes: string | null;
  status: string;
  priority: string | null;
  estimated_value: string | number | null;
  next_followup_at: string | null;
  converted_appointment_id: number | null;
  created_by_name: string | null;
  created_at: string;
  updated_at: string | null;
}

export interface DrEnquiryFollowup {
  id: number;
  followup_date: string | null;
  notes: string | null;
  status: string | null;
  next_followup_at: string | null;
  created_at: string;
}

export interface DrEnquiryInput {
  patient_id: number | null;
  enquiry_for: string;
  source: string;
  status: string;
  priority: string;
  notes: string;
  estimated_value: number | null;
  next_followup_at: string; // YYYY-MM-DD
}

export interface DrEnquiryFollowupInput {
  followup_date: string;
  notes: string;
  status: string;
  next_followup_at: string;
}

export interface DrConvertInput {
  appointment_datetime: string; // datetime-local
  doctor_name: string;
  reason: string;
}
