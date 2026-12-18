import { formatMoney } from "@/lib/format";
import { mockInvoices } from "@/mocks/invoices";
import type { Invoice, InvoiceStatus } from "@/types/billing";
import { addNotification } from "./notifications";

let invoices: Invoice[] = [...mockInvoices];
const wait = () => new Promise((resolve) => setTimeout(resolve, 400));

export async function getInvoices(status: InvoiceStatus | ""): Promise<Invoice[]> {
  await wait();
  return invoices
    .filter((i) => !status || i.status === status)
    .sort((a, b) => b.issuedDate.localeCompare(a.issuedDate));
}

export async function recordPayment(id: string) {
  await wait();
  const invoice = invoices.find((i) => i.id === id);
  if (!invoice) throw new Error("Invoice not found.");
  invoices = invoices.map((i) => (i.id === id ? { ...i, status: "paid" } : i));
  addNotification({
    message: `Payment of ${formatMoney(invoice.amount)} recorded for ${invoice.patientName}.`,
    roles: ["receptionist", "admin"],
  });
}