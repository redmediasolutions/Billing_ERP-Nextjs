import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type { DrSupplier, DrSupplierDetail, DrSupplierInput } from "../types";

export const drSuppliersRepository = {
  list: () => drGet<{ suppliers: DrSupplier[] }>("/suppliers"),
  detail: (id: number) => drGet<DrSupplierDetail>(`/suppliers/${id}/detail`),
  create: (input: DrSupplierInput) =>
    drSend<{ supplier_id?: number; id?: number }>("POST", "/suppliers", withNulls({ ...input })),
  update: (id: number, input: DrSupplierInput) =>
    drSend("PUT", `/suppliers/${id}`, withNulls({ ...input })),
  archive: (id: number) => drSend("PUT", `/suppliers/${id}/archive`),
};
