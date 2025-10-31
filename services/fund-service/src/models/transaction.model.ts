import { Schema, model, Document, Types } from "mongoose";

export interface ITransaction extends Document {
  transactionstatus: string;
  transactionDate: string;
  accountno: string;
  bankname: string;
  user_id?: Types.ObjectId;
  admin_id?:Types.ObjectId;
  beneficiaryname: string;
  transfertype: string;
  beneficiaryPhone: string;
  transactionamount: number;
  agentname: string;
  systemTransId: string;
  providerTransId: string;
  code?: number;
  agentTransactionId: string;
}

const TransactionSchema = new Schema<ITransaction>(
  {
    transactionstatus: { type: String, required: true },
    transactionDate: { type: String, required: true },
    accountno: { type: String, required: true },
    bankname: { type: String, required: true },
    beneficiaryname: { type: String, required: true },
    transfertype: {
      type: String,
      required: true,
    },
    user_id: {
      type: Schema.Types.ObjectId,
      required: false,
    },
    admin_id: {
      type: Schema.Types.ObjectId,
      required: false,
    },
    beneficiaryPhone: { type: String, required: true },
    transactionamount: { type: Number, required: true },
    agentname: { type: String, required: true },
    systemTransId: { type: String, required: true },
    providerTransId: { type: String, required: false },
    code: { type: Number, required: false },
    agentTransactionId: { type: String, default: "" },
  },
  { timestamps: true }
);

export const TransactionModel = model<ITransaction>("Transaction", TransactionSchema);
