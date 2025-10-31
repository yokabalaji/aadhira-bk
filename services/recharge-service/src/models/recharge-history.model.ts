import { Document, model, Schema } from "mongoose";

export interface IRecharge extends Document {
  user_id: Schema.Types.ObjectId;
  op_code: string;
  recharge_number: string;
  amount: string;
  provider: Schema.Types.ObjectId;
  txid?: string;
  status?: string;
  opid?: string;
  orderid: string;
}

const rechargeSchema = new Schema<IRecharge>(
  {
    user_id: { type: Schema.Types.ObjectId, ref: "User", required: true },
    txid: { type: String },
    opid: { type: String },
    provider: { type: Schema.Types.ObjectId, ref: "Provider", required: true },
    status: { type: String, enum: ["Success", "Failure", "Pending"], default: "Pending" },
    op_code: { type: String, required: true },
    recharge_number: { type: String, required: true },
    amount: { type: String, required: true },
    orderid: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

export const Recharge = model<IRecharge>("recharge_history", rechargeSchema);
