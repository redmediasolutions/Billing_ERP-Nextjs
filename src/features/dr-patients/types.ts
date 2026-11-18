export type DrGender = "male" | "female" | "other";

export interface DrPatient {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  gender: DrGender | string | null;
  dob: string | null;
  is_archived: number | boolean;
  archived_at: string | null;
  last_visit: string | null;
}

/** POST/PUT /patients body - every key is always sent */
export interface DrPatientInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  gender: string;
  dob: string; // YYYY-MM-DD
}
