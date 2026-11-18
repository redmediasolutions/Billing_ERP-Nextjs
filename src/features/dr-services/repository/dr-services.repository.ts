import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type { DrService, DrServiceInput } from "../types";

export const drServicesRepository = {
  list: () => drGet<{ services: DrService[] }>("/services"),
  create: (input: DrServiceInput) => drSend("POST", "/services", withNulls({ ...input })),
  update: (id: number, input: DrServiceInput) =>
    drSend("PUT", `/services/${id}`, withNulls({ ...input })),
  remove: (id: number) => drSend("DELETE", `/services/${id}`),
};
