import { mockPatients } from "@/mocks/patients";
import type { NewPatient, Patient } from "@/types/patient";

let patients = [...mockPatients];
const wait = () => new Promise((resolve) => setTimeout(resolve, 400));
export const PAGE_SIZE = 5;

export async function getPatients(query: { search: string; gender: string; page: number }) {
  await wait();
  const term = query.search.trim().toLowerCase();
  const matches = patients.filter(
    (p) =>
      (p.name.toLowerCase().includes(term) || p.phone.includes(term)) &&
      (!query.gender || p.gender === query.gender),
  );
  const start = (query.page - 1) * PAGE_SIZE;
  return { items: matches.slice(start, start + PAGE_SIZE), total: matches.length };
}

export async function getPatient(id: string): Promise<Patient | undefined> {
  await wait();
  return patients.find((p) => p.id === id);
}

export async function createPatient(data: NewPatient): Promise<Patient> {
  await wait();
  const patient = { ...data, id: crypto.randomUUID() };
  patients = [patient, ...patients];
  return patient;
}