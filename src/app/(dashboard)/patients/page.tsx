import { PageHeader } from "@/components/layout/PageHeader";
import { PatientList } from "@/features/patients/PatientList";

export default function PatientsPage() {
  return (
    <>
      <PageHeader title="Patients" description="Find and register patients." />
      <PatientList />
    </>
  );
}