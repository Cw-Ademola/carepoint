import { PageHeader } from "@/components/layout/PageHeader";
import { BookingForm } from "@/features/appointments/BookingForm";

export default function NewAppointmentPage() {
  return (
    <>
      <PageHeader title="Book appointment" description="Choose a patient, then a time." />
      <BookingForm />
    </>
  );
}