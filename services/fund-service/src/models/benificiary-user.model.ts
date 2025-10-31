import { Schema, model, Document, Types } from "mongoose";

export interface IBeneficiary extends Document {
  bene_name: string;
  bene_accno: string;
  bene_bankid?: string;
  bene_mobno: string;
  bene_bank: string;
  bene_ifsc: string;
  bene_id: string;
  trnasferMode: string;
  lasttran_id?: string;
  lasttran_status?: string;
  lasttran_date?: string;
  lasttran_time?: string;
  user_id?: Types.ObjectId;
  createdAt?: Date;
  updatedAt?: Date;
}

const BeneficiarySchema = new Schema<IBeneficiary>(
  {
    bene_name: { type: String, required: true, trim: true },
    bene_accno: { type: String, required: true },
    bene_id: { type: String, required: true, unique: true }, 
    bene_bankid: { type: String },
    user_id: { type: Schema.Types.ObjectId, ref: "User" },
    bene_mobno: { type: String, required: true, match: /^[0-9]{10}$/ },
    bene_bank: { type: String, required: true },
    bene_ifsc: { type: String, required: true },
    trnasferMode: { type: String, required: true },
    lasttran_id: { type: String },
    lasttran_status: { type: String },
    lasttran_date: { type: String },
    lasttran_time: { type: String },
  },
  { timestamps: true }
);

export const BeneficiaryModel = model<IBeneficiary>("Beneficiary", BeneficiarySchema);
