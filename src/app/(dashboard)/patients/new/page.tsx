import { PageHeader } from "@/components/layout/PageHeader";
import { PatientForm } from "@/features/patients/PatientForm";

export default function NewPatientPage() {
  return (
    <>
      <PageHeader title="Register patient" description="All fields are required." />
      <PatientForm />
    </>
  );
}