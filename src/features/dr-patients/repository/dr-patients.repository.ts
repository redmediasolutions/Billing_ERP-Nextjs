import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";

import type { DrPatient, DrPatientInput } from "../types";

export const drPatientsRepository = {
  list: () => drGet<{ patients: DrPatient[] }>("/patients"),

  create: (input: DrPatientInput) =>
    drSend<{ patient: { id: number; name: string } }>("POST", "/patients", withNulls({ ...input })),

  update: (id: number, input: DrPatientInput) =>
    drSend("PUT", `/patients/${id}`, withNulls({ ...input })),

  archive: (id: number) => drSend("PUT", `/patients/${id}/archive`),
};
