import { uploadToSignedUrl } from "@/features/dr-clinic/lib/dr-api";
import { num } from "@/features/dr-clinic/lib/dr-format";

import { drPurchasesRepository } from "../repository/dr-purchases.repository";
import type { DrPurchase, DrPurchaseInput, DrPurchasePaymentInput } from "../types";

function normalize<T extends DrPurchase>(p: T): T {
  return {
    ...p,
    total_amount: num(p.total_amount),
    paid_amount: num(p.paid_amount),
    balance_amount: num(p.balance_amount),
  };
}

export const drPurchasesService = {
  async list() {
    return (await drPurchasesRepository.list()).purchases.map(normalize);
  },
  async summary() {
    const s = (await drPurchasesRepository.summary()).summary;
    return {
      total_purchases: num(s?.total_purchases),
      total_amount: num(s?.total_amount),
      total_paid: num(s?.total_paid),
      total_due: num(s?.total_due),
    };
  },
  async get(id: number) {
    const d = await drPurchasesRepository.get(id);
    return {
      purchase: normalize(d.purchase),
      payments: (d.payments || []).map((p) => ({ ...p, amount: num(p.amount) })),
      attachments: d.attachments || [],
    };
  },
  async save(id: number | null, input: DrPurchaseInput) {
    if (id) {
      await drPurchasesRepository.update(id, input);
      return id;
    }
    const res = await drPurchasesRepository.create(input);
    return Number(res.purchase_id || res.id || 0);
  },
  remove: (id: number) => drPurchasesRepository.remove(id),
  pay: (id: number, input: DrPurchasePaymentInput) => drPurchasesRepository.pay(id, input),

  async attach(id: number, file: File) {
    const type = file.type || "application/octet-stream";
    const { uploadUrl, fileKey } = await drPurchasesRepository.uploadUrl(id, file.name, type);
    await uploadToSignedUrl(uploadUrl, file);
    await drPurchasesRepository.addAttachment(id, {
      file_name: file.name,
      file_url: fileKey,
      file_type: file.name.split(".").pop()?.toLowerCase() || type,
      file_size: file.size,
    });
  },
  removeAttachment: (attachmentId: number) => drPurchasesRepository.removeAttachment(attachmentId),
};
