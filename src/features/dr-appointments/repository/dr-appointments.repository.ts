import { drGet, drSend, withNulls } from "@/features/dr-clinic/lib/dr-api";
import { fromDateTimeInput } from "@/features/dr-clinic/lib/dr-format";

import type { DrAppointment, DrAppointmentInput } from "../types";

type List = { appointments: DrAppointment[] };

export const drAppointmentsRepository = {
  list: () => drGet<List>("/appointments"),
  today: () => drGet<List>("/appointments/today"),
  upcoming: () => drGet<List>("/appointments/upcoming"),
  archived: () => drGet<List>("/appointments/archived"),

  create: (input: DrAppointmentInput) =>
    drSend(
      "POST",
      "/appointments",
      withNulls({
        ...input,
        appointment_datetime: fromDateTimeInput(input.appointment_datetime),
      })
    ),

  setStatus: (id: number, status: string) =>
    drSend("PUT", `/appointments/${id}/status`, { status }),

  archive: (id: number) => drSend("PUT", `/appointments/${id}/archive`),
  restore: (id: number) => drSend("PUT", `/appointments/${id}/restore`),
};
