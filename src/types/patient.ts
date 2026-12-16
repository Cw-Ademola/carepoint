export type Patient = {
  id: string;
  name: string;
  phone: string;
  gender: "female" | "male";
  dateOfBirth: string; // YYYY-MM-DD
};

export type NewPatient = Omit<Patient, "id">; // a Patient without an id