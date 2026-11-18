import { num } from "@/features/dr-clinic/lib/dr-format";

import { drMedicinesRepository } from "../repository/dr-medicines.repository";
import type { DrBatch, DrBatchInput, DrMedicine, DrMedicineInput } from "../types";

/** The API lists one row per batch; group them per medicine. */
function group(rows: Awaited<ReturnType<typeof drMedicinesRepository.list>>["medicines"]) {
  const map = new Map<number, DrMedicine>();
  for (const r of rows) {
    let m = map.get(r.medicine_id);
    if (!m) {
      m = {
        id: r.medicine_id,
        name: r.medicine_name,
        category: r.category,
        manufacturer: r.manufacturer,
        description: r.description,
        stock: 0,
        batches: [],
        nearest_expiry: null,
        price_from: null,
      };
      map.set(r.medicine_id, m);
    }
    if (r.batch_id) {
      const batch: DrBatch = {
        id: r.batch_id,
        medicine_id: r.medicine_id,
        batch_no: r.batch_no,
        quantity: num(r.quantity),
        purchase_price: num(r.purchase_price),
        selling_price: num(r.selling_price),
        expiry_date: r.expiry_date,
        created_at: r.created_at,
      };
      m.batches.push(batch);
      m.stock += batch.quantity;
      if (batch.quantity > 0) {
        if (!m.nearest_expiry || (batch.expiry_date && batch.expiry_date < m.nearest_expiry)) {
          m.nearest_expiry = batch.expiry_date;
        }
        const price = num(batch.selling_price);
        m.price_from = m.price_from === null ? price : Math.min(m.price_from, price);
      }
    }
  }
  return [...map.values()].sort((a, b) => a.name.localeCompare(b.name));
}

export const drMedicinesService = {
  async list() {
    return group((await drMedicinesRepository.list()).medicines || []);
  },
  async batches(medicineId: number) {
    return (await drMedicinesRepository.batches(medicineId)).batches.map((b) => ({
      ...b,
      quantity: num(b.quantity),
    }));
  },
  create: (input: DrMedicineInput) => drMedicinesRepository.create(input),
  addBatch: (medicineId: number, input: DrBatchInput) =>
    drMedicinesRepository.addBatch(medicineId, input),
  updateBatch: (batchId: number, input: DrBatchInput) =>
    drMedicinesRepository.updateBatch(batchId, input),
  adjustStock: (batchId: number, type: "add" | "deduct", quantity: number) =>
    drMedicinesRepository.adjustStock(batchId, type, quantity),
};
