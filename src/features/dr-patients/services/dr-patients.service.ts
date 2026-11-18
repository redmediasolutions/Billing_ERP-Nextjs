import { drPatientsRepository } from "../repository/dr-patients.repository";
import type { DrPatient, DrPatientInput } from "../types";

function normalize(p: DrPatient): DrPatient {
  return { ...p, is_archived: Number(p.is_archived) === 1 || p.is_archived === true };
}

export const drPatientsService = {
  async list() {
    return (await drPatientsRepository.list()).patients.map(normalize);
  },
  create: (input: DrPatientInput) => drPatientsRepository.create(input),
  update: (id: number, input: DrPatientInput) => drPatientsRepository.update(id, input),
  archive: (id: number) => drPatientsRepository.archive(id),
};
