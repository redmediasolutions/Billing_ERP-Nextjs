import { DR_API, drGet, drSend } from "@/features/dr-clinic/lib/dr-api";

import type {
  DrBillInput,
  DrInvoiceDetail,
  DrInvoiceRow,
  DrPaymentInput,
} from "../types";

type Saved = { bill_id: number | string; invoice_number?: string; status?: string };

export const drBillingRepository = {
  nextNumber: () => drGet<{ invoice_number: string }>("/billing/next-number"),
  list: () => drGet<{ invoices: DrInvoiceRow[] }>("/invoices"),
  get: (id: number) => drGet<DrInvoiceDetail>(`/invoices/${id}`),

  create: (input: DrBillInput) => drSend<Saved>("POST", "/billing", input),
  update: (id: number, input: DrBillInput) => drSend<Saved>("PUT", `/billing/${id}`, input),

  /** total = bill final amount, used by sir's payment middleware */
  pay: (id: number, payments: DrPaymentInput[], total: number) =>
    drSend<{ status: string }>("POST", `/billing/${id}/payments`, { payments, total }),

  sendWhatsapp: (id: number) => drSend("POST", `/invoices/${id}/send-whatsapp`),
};

/** Public invoice PDF (same link the patient gets on WhatsApp) */
export function drInvoicePdfPath(token: string, invoiceNumber: string) {
  return `${DR_API}/public/invoice/${token}/${invoiceNumber}.pdf`;
}
