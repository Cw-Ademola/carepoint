import { PageHeader } from "@/components/layout/PageHeader";
import { AppointmentCalendar } from "@/features/appointments/AppointmentCalendar";

export default function AppointmentsPage() {
  return (
    <>
      <PageHeader title="Appointments" description="View and book visits." />
      <AppointmentCalendar />
    </>
  );
}