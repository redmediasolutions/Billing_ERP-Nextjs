import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type { DrBatch, DrBatchInput, DrMedicineInput, DrMedicineRow } from "../types";

export const drMedicinesRepository = {
  list: () => drGet<{ medicines: DrMedicineRow[] }>("/medicines"),
  batches: (medicineId: number) =>
    drGet<{ batches: DrBatch[] }>(`/medicines/${medicineId}/batches`),

  create: (input: DrMedicineInput) =>
    drSend<{ medicine_id: number }>("POST", "/medicines", withNulls({ ...input })),

  addBatch: (medicineId: number, input: DrBatchInput) =>
    drSend("POST", "/medicine-batches", withNulls({ medicine_id: medicineId, ...input })),

  updateBatch: (batchId: number, input: DrBatchInput) =>
    drSend("PUT", `/medicine-batches/${batchId}`, withNulls({ ...input })),

  adjustStock: (batchId: number, type: "add" | "deduct", quantity: number) =>
    drSend("PUT", `/medicine-batches/${batchId}/stock`, { type, quantity }),
};
