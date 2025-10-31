import { Document, model, Schema } from "mongoose";

export interface IFundRequest extends Document {
  receiver_id: string;
  sender_id: string;
  sender_type: "user" | "admin";
  amount: number;
  commision?: number;
  reference_id: string;
  payment_date: Date;
  payment_mode: string;
  remarks: string;
  status: "approved" | "pending" | "rejected";
}

var fundRequestSchema = new Schema<IFundRequest>({
  receiver_id: {
    type: String,
    required: true,
    index: true,
    default: "6762b95103e1a4d0c20dae5f",
  },
  sender_id: {
    type: String,
    required: true,
  },
  sender_type: {
    type: String,
    enum: ["user", "admin"],
    default: "user",
  },
  amount: {
    type: Number,
    required: true,
  },
  commision: {
    type: Number,
  },
  reference_id: {
    type: String,
    required: false,
  },
  payment_date: {
    type: Date,
    required: true,
  },
  payment_mode: {
    type: String,
    required: true,
  },
  remarks: {
    type: String,
  },
  status: {
    type: String,
    required: true,
    default: "pending",
    enum: ["approved", "pending", "rejected", "cancelled"],
  },
});

export const FundRequest = model<IFundRequest>("FundRequest", fundRequestSchema);
