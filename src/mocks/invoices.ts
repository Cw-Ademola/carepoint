import type { Invoice } from "@/types/billing";

export const mockInvoices: Invoice[] = [
  { id: "INV-001", patientName: "Amaka Testpatient", description: "Consultation", amount: 15000, status: "unpaid", issuedDate: "2026-12-14" },
  { id: "INV-002", patientName: "Bayo Testpatient", description: "Lab tests", amount: 32500, status: "paid", issuedDate: "2026-12-10" },
  { id: "INV-003", patientName: "Chidi Testpatient", description: "Follow-up", amount: 10000, status: "overdue", issuedDate: "2026-11-20" },
  { id: "INV-004", patientName: "Dami Testpatient", description: "Consultation", amount: 15000, status: "unpaid", issuedDate: "2026-12-16" },
  { id: "INV-005", patientName: "Efe Testpatient", description: "X-ray", amount: 28000, status: "overdue", issuedDate: "2026-11-25" },
];