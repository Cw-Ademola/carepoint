import { api } from "@/lib/api";
import type { Invoice, InvoiceStatus } from "@/types/billing";
import { refreshNotifications } from "./notifications";

export function getInvoices(status: InvoiceStatus | "") {
  const params = new URLSearchParams();
  if (status) params.set("status", status);
  return api<Invoice[]>(`/invoices?${params}`);
}

export async function recordPayment(id: string) {
  await api<Invoice>(`/invoices/${id}/payments`, { method: "POST" });
  refreshNotifications();
}