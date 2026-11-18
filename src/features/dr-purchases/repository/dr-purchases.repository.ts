import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type {
  DrPurchase,
  DrPurchaseDetail,
  DrPurchaseInput,
  DrPurchasePaymentInput,
  DrPurchaseSummary,
} from "../types";

export const drPurchasesRepository = {
  list: () => drGet<{ purchases: DrPurchase[] }>("/purchases"),
  summary: () => drGet<{ summary: DrPurchaseSummary }>("/purchases-summary"),
  get: (id: number) => drGet<DrPurchaseDetail>(`/purchases/${id}`),
  create: (input: DrPurchaseInput) =>
    drSend<{ purchase_id?: number; id?: number }>("POST", "/purchases", withNulls({ ...input })),
  update: (id: number, input: DrPurchaseInput) =>
    drSend("PUT", `/purchases/${id}`, withNulls({ ...input })),
  remove: (id: number) => drSend("DELETE", `/purchases/${id}`),
  pay: (id: number, input: DrPurchasePaymentInput) =>
    drSend("POST", `/purchases/${id}/payment`, withNulls({ ...input })),
  uploadUrl: (id: number, fileName: string, contentType: string) =>
    drSend<{ uploadUrl: string; fileKey: string }>("POST", `/purchases/${id}/upload-url`, {
      fileName,
      contentType,
    }),
  addAttachment: (
    id: number,
    input: { file_name: string; file_url: string; file_type: string; file_size: number }
  ) => drSend("POST", `/purchases/${id}/attachments`, input),
  removeAttachment: (attachmentId: number) =>
    drSend("DELETE", `/purchase-attachments/${attachmentId}`),
};
