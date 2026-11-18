import { num } from "@/features/dr-clinic/lib/dr-format";

import { drSuppliersRepository } from "../repository/dr-suppliers.repository";
import type { DrSupplierInput } from "../types";

export const drSuppliersService = {
  async list() {
    return (await drSuppliersRepository.list()).suppliers
      .map((s) => ({ ...s, outstanding: num(s.outstanding ?? s.outstanding_amount) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  },
  detail: (id: number) => drSuppliersRepository.detail(id),
  save: (id: number | null, input: DrSupplierInput) =>
    id ? drSuppliersRepository.update(id, input) : drSuppliersRepository.create(input),
  archive: (id: number) => drSuppliersRepository.archive(id),
};
