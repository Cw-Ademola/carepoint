import { Router } from "express";
import mongoose from "mongoose";
import { todayString } from "../lib/dates";
import { notify } from "../lib/notify";
import { requireAuth } from "../middleware/requireAuth";
import { requireRole } from "../middleware/requireRole";
import { Invoice } from "../models/Invoice";

export const invoicesRouter = Router();

// Doctors have no access to billing at all
invoicesRouter.use(requireAuth, requireRole("receptionist", "admin"));

// GET /api/invoices?status=paid|unpaid|overdue
invoicesRouter.get("/", async (req, res) => {
  const { status } = req.query;
  const today = todayString();
  const filter: Record<string, unknown> = {};

  if (status === "paid") {
    filter.paidAt = { $ne: null };
  } else if (status === "unpaid") {
    filter.paidAt = null;
    filter.dueDate = { $gte: today };
  } else if (status === "overdue") {
    filter.paidAt = null;
    filter.dueDate = { $lt: today };
  } else if (status !== undefined && status !== "") {
    res.status(400).json({ message: "Status must be paid, unpaid or overdue." });
    return;
  }

  const invoices = await Invoice.find(filter).sort({ issuedDate: -1, number: -1 });
  res.json(invoices.map((i) => i.toJSON()));
});

// POST /api/invoices/:id/payments
invoicesRouter.post("/:id/payments", async (req, res) => {
  const { id } = req.params;

  if (!mongoose.isValidObjectId(id)) {
    res.status(404).json({ message: "Invoice not found." });
    return;
  }

  // One atomic step: only an invoice that is still unpaid gets updated.
  // If two clicks arrive together, only one finds it unpaid.
  const paid = await Invoice.findOneAndUpdate(
    { _id: id, paidAt: null },
    { paidAt: new Date() },
    { new: true },
  );

  if (paid) {
    const amount = new Intl.NumberFormat("en-NG", {
      style: "currency",
      currency: "NGN",
      maximumFractionDigits: 0,
    }).format(paid.amount);

    await notify(`Payment of ${amount} recorded for ${paid.patientName}.`, {
      roles: ["receptionist", "admin"],
    });

    res.json(paid.toJSON());
    return;
  }

  const exists = await Invoice.exists({ _id: id });
  res
    .status(exists ? 409 : 404)
    .json({ message: exists ? "This invoice is already paid." : "Invoice not found." });
});