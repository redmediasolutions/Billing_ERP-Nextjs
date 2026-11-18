import { drAppointmentsRepository } from "../repository/dr-appointments.repository";
import type { DrAppointmentInput } from "../types";

export type DrAppointmentView = "today" | "upcoming" | "all" | "archived";

export const drAppointmentsService = {
  async list(view: DrAppointmentView) {
    const res =
      view === "today"
        ? await drAppointmentsRepository.today()
        : view === "upcoming"
          ? await drAppointmentsRepository.upcoming()
          : view === "archived"
            ? await drAppointmentsRepository.archived()
            : await drAppointmentsRepository.list();
    return res.appointments || [];
  },
  create: (input: DrAppointmentInput) => drAppointmentsRepository.create(input),
  setStatus: (id: number, status: string) => drAppointmentsRepository.setStatus(id, status),
  archive: (id: number) => drAppointmentsRepository.archive(id),
  restore: (id: number) => drAppointmentsRepository.restore(id),
};
