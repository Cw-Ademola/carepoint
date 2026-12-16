"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { createPatient } from "@/services/patients";
import type { NewPatient } from "@/types/patient";

export function PatientForm() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSaving, setIsSaving] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const patient: NewPatient = {
      name: String(data.get("name")).trim(),
      phone: String(data.get("phone")).trim(),
      gender: data.get("gender") === "male" ? "male" : "female",
      dateOfBirth: String(data.get("dateOfBirth")),
    };
    if (!patient.name) return setError("Enter the patient’s name.");
    if (!/^\d{11}$/.test(patient.phone)) return setError("Enter an 11-digit phone number.");

    setError("");
    setIsSaving(true);
    const saved = await createPatient(patient);
    router.push(`/patients/${saved.id}`);
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-md space-y-4">
      <Input label="Full name" name="name" required />
      <Input label="Phone number" name="phone" type="tel" required />
      <Input label="Date of birth" name="dateOfBirth" type="date" max={new Date().toISOString().slice(0, 10)} required />
      <Select label="Gender" name="gender">
        <option value="female">Female</option>
        <option value="male">Male</option>
      </Select>
      {error && <p role="alert" className="text-sm text-danger">{error}</p>}
      <Button type="submit" isLoading={isSaving}>Save patient</Button>
    </form>
  );
}