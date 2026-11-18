import { num } from "@/features/dr-clinic/lib/dr-format";

import { drBillingRepository } from "../repository/dr-billing.repository";
import type {
  DrBillInput,
  DrBillLine,
  DrInvoiceDetail,
  DrPaymentInput,
} from "../types";

export function billTotals(lines: DrBillLine[], discount: number) {
  const total = lines.reduce((sum, l) => sum + num(l.qty) * num(l.price), 0);
  const safeDiscount = Math.min(Math.max(num(discount), 0), total);
  return { total, discount: safeDiscount, final: total - safeDiscount };
}

export function toBillInput(
  patientId: number,
  lines: DrBillLine[],
  discount: number,
  billDate: string | null
): DrBillInput {
  const t = billTotals(lines, discount);
  return {
    patient_id: patientId,
    items: lines.map((l) =>
      l.type === "medicine"
        ? { type: "medicine", medicine_batch_id: l.ref_id, qty: num(l.qty), price: num(l.price) }
        : { type: "service", service_id: l.ref_id, qty: num(l.qty), price: num(l.price) }
    ),
    discount: t.discount,
    total: t.total,
    bill_date: billDate,
  };
}

export const drBillingService = {
  async nextNumber() {
    return (await drBillingRepository.nextNumber()).invoice_number;
  },

  async list() {
    return (await drBillingRepository.list()).invoices.map((i) => ({
      ...i,
      final_amount: num(i.final_amount),
    }));
  },

  async get(id: number): Promise<DrInvoiceDetail> {
    const d = await drBillingRepository.get(id);
    return {
      bill: {
        ...d.bill,
        total_amount: num(d.bill.total_amount),
        discount: num(d.bill.discount),
        final_amount: num(d.bill.final_amount),
      },
      items: (d.items || []).map((i) => ({
        ...i,
        quantity: num(i.quantity),
        price: num(i.price),
        total: num(i.total),
        stock: num(i.stock),
      })),
      payments: (d.payments || []).map((p) => ({
        ...p,
        amount: num(p.amount),
        extra: num(p.extra),
      })),
      summary: {
        total_paid: num(d.summary?.total_paid),
        balance: num(d.summary?.balance),
      },
    };
  },

  async save(id: number | null, input: DrBillInput) {
    const res = id
      ? await drBillingRepository.update(id, input)
      : await drBillingRepository.create(input);
    return Number(res.bill_id || id);
  },

  pay: (id: number, payments: DrPaymentInput[], total: number) =>
    drBillingRepository.pay(id, payments, total),

  sendWhatsapp: (id: number) => drBillingRepository.sendWhatsapp(id),
};
