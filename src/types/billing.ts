export type InvoiceStatus = "unpaid" | "paid" | "overdue";

export type Invoice = {
  id: string;
  patientName: string;
  description: string;
  amount: number; // whole naira
  status: InvoiceStatus;
  issuedDate: string; // YYYY-MM-DD
};