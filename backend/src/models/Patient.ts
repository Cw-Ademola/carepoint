import { Schema, model } from "mongoose";

interface IPatient {
  name: string;
  phone: string;
  gender: "female" | "male";
  dateOfBirth: string; // YYYY-MM-DD, same format the frontend uses
}

const patientSchema = new Schema<IPatient>(
  {
    name: { type: String, required: true, trim: true },
    phone: { type: String, required: true, trim: true },
    gender: { type: String, enum: ["female", "male"], required: true },
    dateOfBirth: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
  },
  {
    timestamps: true,
    toJSON: {
      transform: (_doc, ret) => {
        const { _id, __v, ...rest } = ret;
        return { id: String(_id), ...rest };
      },
    },
  },
);

export const Patient = model<IPatient>("Patient", patientSchema);