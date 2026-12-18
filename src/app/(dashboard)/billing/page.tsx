import { PageHeader } from "@/components/layout/PageHeader";
import { InvoiceList } from "@/features/billing/InvoiceList";

export default function BillingPage() {
  return (
    <>
      <PageHeader title="Billing" description="Invoices and payments." />
      <InvoiceList />
    </>
  );
}