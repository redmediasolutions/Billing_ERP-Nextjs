export type DrBillStatus = "unpaid" | "partial" | "paid";
export type DrPaymentMethod = "cash" | "upi" | "card";

export const DR_PAYMENT_METHODS: DrPaymentMethod[] = ["cash", "upi", "card"];

/** Card payments carry a 2% charge (sir's payment middleware). */
export const DR_CARD_CHARGE_PERCENT = 2;

export interface DrInvoiceRow {
  bill_id: number;
  invoice_number: string;
  patient_name: string | null;
  bill_date: string;
  final_amount: number;
  status: DrBillStatus;
  is_archived: boolean;
}

export interface DrBill {
  bill_id: number;
  invoice_number: string;
  patient_id: number;
  patient_name: string | null;
  bill_date: string;
  total_amount: number;
  discount: number;
  final_amount: number;
  payment_method: string | null;
  status: DrBillStatus;
}

export interface DrBillItem {
  item_id: number;
  type: "medicine" | "service";
  name: string | null;
  quantity: number;
  price: number;
  total: number;
  medicine_batch_id: number | null;
  service_id: number | null;
  stock: number;
}

export interface DrBillPayment {
  method: DrPaymentMethod | string;
  amount: number;
  extra: number;
  ref: string | null;
  payment_date: string | null;
}

export interface DrInvoiceDetail {
  bill: DrBill;
  items: DrBillItem[];
  payments: DrBillPayment[];
  summary: { total_paid: number; balance: number };
}

/** One line in the bill form */
export interface DrBillLine {
  key: string;
  type: "medicine" | "service";
  ref_id: number; // medicine batch id or service id
  name: string;
  detail: string;
  qty: number;
  price: number;
  max?: number; // available stock for medicines
}

export interface DrBillInput {
  patient_id: number;
  items: {
    type: "medicine" | "service";
    medicine_batch_id?: number;
    service_id?: number;
    qty: number;
    price: number;
  }[];
  discount: number;
  total: number;
  bill_date: string | null;
}

export interface DrPaymentInput {
  method: DrPaymentMethod;
  amount: number;
  reference_no: string | null;
  payment_date: string | null;
}
