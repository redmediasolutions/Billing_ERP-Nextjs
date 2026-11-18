export interface DrSupplier {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
  gst_number: string | null;
  notes: string | null;
  is_active: number;
  outstanding?: string | number;
  outstanding_amount?: string | number;
  created_at: string;
}

export interface DrSupplierInput {
  name: string;
  phone: string;
  email: string;
  address: string;
  gst_number: string;
  notes: string;
}

export interface DrSupplierDetail {
  supplier: DrSupplier;
  summary: {
    total_purchases: number;
    total_purchase_amount: string | number;
    total_paid: string | number;
    total_due: string | number;
    overdue_amount: string | number;
    overdue_count: number;
  };
  purchases: (import("@/features/dr-purchases/types").DrPurchase & { is_overdue: number })[];
}
