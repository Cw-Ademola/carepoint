"use client";

import { useEffect, useState } from "react";
import { Button } from "@/components/ui/Button";
import { Select } from "@/components/ui/Select";
import { cn } from "@/lib/cn";
import { formatMoney } from "@/lib/format";
import { getInvoices, recordPayment } from "@/services/billing";
import type { Invoice, InvoiceStatus } from "@/types/billing";

const badge: Record<InvoiceStatus, string> = {
  paid: "bg-emerald-100 text-emerald-900",
  unpaid: "bg-amber-100 text-amber-900",
  overdue: "bg-rose-100 text-rose-900",
};

export function InvoiceList() {
  const [status, setStatus] = useState<InvoiceStatus | "">("");
  const [invoices, setInvoices] = useState<Invoice[] | null>(null);
  const [version, setVersion] = useState(0);
  const [payingId, setPayingId] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    getInvoices(status)
      .then((data) => {
        if (!active) return;
        setError("");
        setInvoices(data);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Couldn’t load invoices.");
      });
    return () => {
      active = false;
    };
  }, [status, version]);

  async function pay(id: string) {
    setError("");
    setPayingId(id);
    try {
      await recordPayment(id);
      setVersion((v) => v + 1);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Couldn’t record the payment.");
    }
    setPayingId("");
  }

  const outstanding = (invoices ?? [])
    .filter((i) => i.status !== "paid")
    .reduce((sum, i) => sum + i.amount, 0);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <Select
          label="Status"
          value={status}
          onChange={(e) => setStatus(e.target.value as InvoiceStatus | "")}
        >
          <option value="">All</option>
          <option value="unpaid">Unpaid</option>
          <option value="overdue">Overdue</option>
          <option value="paid">Paid</option>
        </Select>
        <p className="text-sm">
          Outstanding in this view: <strong>{formatMoney(outstanding)}</strong>
        </p>
      </div>

      {error && (
        <p role="alert" className="text-sm text-danger">
          {error}
        </p>
      )}

      {!invoices && !error ? (
        <p className="text-muted">Loading invoices…</p>
      ) : invoices && invoices.length === 0 ? (
        <p className="text-muted">No invoices with this status.</p>
      ) : (
        invoices && (
          <div className="overflow-x-auto rounded-xl border border-line bg-surface">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-line text-muted">
                <tr>
                  <th className="p-3">Invoice</th>
                  <th className="p-3">Patient</th>
                  <th className="p-3">Description</th>
                  <th className="p-3">Amount</th>
                  <th className="p-3">Status</th>
                  <th className="p-3">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody>
                {invoices.map((i) => (
                  <tr key={i.id} className="border-b border-line last:border-0">
                    <td className="p-3 font-bold">{i.number}</td>
                    <td className="p-3">{i.patientName}</td>
                    <td className="p-3">{i.description}</td>
                    <td className="p-3">{formatMoney(i.amount)}</td>
                    <td className="p-3">
                      <span
                        className={cn(
                          "rounded-full px-2.5 py-1 text-xs font-bold capitalize",
                          badge[i.status],
                        )}
                      >
                        {i.status}
                      </span>
                    </td>
                    <td className="p-3 text-right">
                      {i.status !== "paid" && (
                        <Button
                          variant="secondary"
                          isLoading={payingId === i.id}
                          disabled={payingId !== ""}
                          onClick={() => pay(i.id)}
                        >
                          Record payment
                        </Button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )
      )}
    </div>
  );
}