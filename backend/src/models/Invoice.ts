import { Schema, model, type Types } from "mongoose";
import { todayString } from "../lib/dates";

interface IInvoice {
  number: string;
  patientId: Types.ObjectId;
  patientName: string;
  description: string;
  amount: number; // whole naira
  issuedDate: string; // YYYY-MM-DD
  dueDate: string; // YYYY-MM-DD
  paidAt: Date | null;
}

const invoiceSchema = new Schema<IInvoice>(
  {
    number: { type: String, required: true, unique: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    patientName: { type: String, required: true },
    description: { type: String, required: true, trim: true },
    amount: {
      type: Number,
      required: true,
      min: 1,
      validate: { validator: Number.isInteger, message: "Amount must be a whole number." },
    },
    issuedDate: { type: String, required: true },
    dueDate: { type: String, required: true },
    paidAt: { type: Date, default: null },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const status = ret.paidAt ? "paid" : ret.dueDate < todayString() ? "overdue" : "unpaid";
        return {
          id: String(ret._id),
          number: ret.number,
          patientName: ret.patientName,
          description: ret.description,
          amount: ret.amount,
          status,
          issuedDate: ret.issuedDate,
        };
      },
    },
  },
);

export const Invoice = model<IInvoice>("Invoice", invoiceSchema);