import { num } from "@/features/dr-clinic/lib/dr-format";

import { drServicesRepository } from "../repository/dr-services.repository";
import type { DrServiceInput } from "../types";

export const drServicesService = {
  async list() {
    return (await drServicesRepository.list()).services
      .map((s) => ({ ...s, cost: num(s.cost) }))
      .sort((a, b) => a.name.localeCompare(b.name));
  },
  save: (id: number | null, input: DrServiceInput) =>
    id ? drServicesRepository.update(id, input) : drServicesRepository.create(input),
  remove: (id: number) => drServicesRepository.remove(id),
};
