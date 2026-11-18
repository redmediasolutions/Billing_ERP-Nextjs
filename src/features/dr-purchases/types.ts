export const DR_PURCHASE_PAY_METHODS = ["cash", "upi", "card", "cheque", "bank"] as const;

export interface DrPurchase {
  id: number;
  supplier_id: number;
  supplier_name?: string | null;
  invoice_number: string | null;
  invoice_file_url: string | null;
  purchase_date: string;
  due_date: string | null;
  total_amount: string | number;
  paid_amount: string | number;
  balance_amount: string | number;
  status: "unpaid" | "partial" | "paid" | string;
  notes: string | null;
  attachment_count?: number;
  payment_count?: number;
  created_at: string;
}

export interface DrPurchasePayment {
  id: number;
  amount: string | number;
  payment_date: string;
  payment_method: string | null;
  reference_number: string | null;
  remarks: string | null;
}

export interface DrPurchaseAttachment {
  id: number;
  file_name: string | null;
  file_url: string;
  file_type: string | null;
  file_size: number | null;
  created_at: string;
}

export interface DrPurchaseDetail {
  purchase: DrPurchase;
  payments: DrPurchasePayment[];
  attachments: DrPurchaseAttachment[];
}

export interface DrPurchaseSummary {
  total_purchases: number;
  total_amount: string | number;
  total_paid: string | number;
  total_due: string | number;
}

export interface DrPurchaseInput {
  supplier_id: number | null;
  invoice_number: string;
  purchase_date: string;
  due_date: string;
  total_amount: number;
  invoice_file_url: string | null;
  notes: string;
}

export interface DrPurchasePaymentInput {
  amount: number;
  payment_method: string;
  payment_date: string;
  reference_number: string;
  remarks: string;
}
