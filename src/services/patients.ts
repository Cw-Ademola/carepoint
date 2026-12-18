import { api, ApiError } from "@/lib/api";
import type { NewPatient, Patient } from "@/types/patient";

export const PAGE_SIZE = 5;

export async function getPatients(query: { search: string; gender: string; page: number }) {
  const params = new URLSearchParams({
    search: query.search,
    page: String(query.page),
    limit: String(PAGE_SIZE),
  });
  if (query.gender) params.set("gender", query.gender);
  return api<{ items: Patient[]; total: number }>(`/patients?${params}`);
}

export async function getPatient(id: string): Promise<Patient | undefined> {
  try {
    return await api<Patient>(`/patients/${id}`);
  } catch (err) {
    if (err instanceof ApiError && err.status === 404) return undefined;
    throw err;
  }
}

export async function createPatient(data: NewPatient): Promise<Patient> {
  return api<Patient>("/patients", { method: "POST", body: data });
}