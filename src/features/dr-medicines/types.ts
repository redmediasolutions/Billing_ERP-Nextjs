/** GET /medicines returns one row per batch (or a row with no batch). */
export interface DrMedicineRow {
  batch_id: number | null;
  medicine_id: number;
  medicine_name: string;
  category: string | null;
  manufacturer: string | null;
  description: string | null;
  batch_no: string | null;
  expiry_date: string | null;
  purchase_price: string | number | null;
  selling_price: string | number | null;
  quantity: number | null;
  created_at: string;
}

export interface DrBatch {
  id: number;
  medicine_id: number;
  batch_no: string | null;
  quantity: number;
  purchase_price: string | number;
  selling_price: string | number;
  expiry_date: string | null;
  created_at: string;
}

/** Medicine grouped from its batch rows */
export interface DrMedicine {
  id: number;
  name: string;
  category: string | null;
  manufacturer: string | null;
  description: string | null;
  stock: number;
  batches: DrBatch[];
  nearest_expiry: string | null;
  price_from: number | null;
}

export interface DrMedicineInput {
  name: string;
  category: string;
  manufacturer: string;
  description: string;
}

export interface DrBatchInput {
  batch_no: string;
  quantity: number;
  purchase_price: number;
  selling_price: number;
  expiry_date: string;
}
