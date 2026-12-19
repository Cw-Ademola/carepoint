"use client";

import { useEffect, useState } from "react";
import { PageHeader } from "@/components/layout/PageHeader";
import { getPatient } from "@/services/patients";
import type { Patient } from "@/types/patient";

export function PatientProfile({ id }: { id: string }) {
  const [patient, setPatient] = useState<Patient | null | undefined>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getPatient(id)
      .then((data) => {
        if (active) setPatient(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Couldn’t load this patient.");
      });
    return () => {
      active = false;
    };
  }, [id]);

  if (error) {
    return (
      <p role="alert" className="text-danger">
        {error}
      </p>
    );
  }
  if (patient === null) return <p className="text-muted">Loading…</p>;
  if (!patient) return <p>Patient not found.</p>;

  return (
    <>
      <PageHeader title={patient.name} description={`Phone: ${patient.phone}`} />
      <p>Date of birth: {patient.dateOfBirth}</p>
      <p className="capitalize">Gender: {patient.gender}</p>
    </>
  );
}