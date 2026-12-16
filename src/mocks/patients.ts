import type { Patient } from "@/types/patient";

const names = ["Amaka", "Bayo", "Chidi", "Dami", "Efe", "Funmi", "Gozie", "Halima", "Ife", "Jide", "Kemi", "Lanre"];

export const mockPatients: Patient[] = names.map((name, i) => ({
  id: String(i + 1),
  name: `${name} Testpatient`,
  phone: `0800000${String(i).padStart(4, "0")}`,
  gender: i % 2 === 0 ? "female" : "male",
  dateOfBirth: `${1970 + i * 3}-0${(i % 9) + 1}-15`,
}));