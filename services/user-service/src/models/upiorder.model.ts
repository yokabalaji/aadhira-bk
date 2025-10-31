import { Schema, model, Document, Types } from "mongoose";

export interface IMerchant {
  name: string;
  upi_id: string;
}

export interface IUPITransaction extends Document {
  customer_vpa?: string;
  amount: number;
  order_id: number;
  client_txn_id: string;
  customer_name: string;
  customer_email: string;
  customer_mobile: string;
  p_info: string;
  upi_txn_id?: string;
  status: string;
  remark?: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
  redirect_url?: string;
  user_id?: Schema.Types.ObjectId;
  txnAt?: string;
  createdAt?: Date;
  merchant?: IMerchant;
}

const MerchantSchema: any = new Schema<IMerchant>(
  {
    name: { type: String, required: false, trim: true },
    upi_id: { type: String, required: false, trim: true },
  },
  { _id: false }
);

const UPITransactionSchema = new Schema<IUPITransaction>(
  {
    customer_vpa: {
      type: String,
      required: false,
      trim: true,
    },
    amount: {
      type: Number,
      required: true,
      min: 1,
    },
    client_txn_id: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },
    customer_name: {
      type: String,
      required: true,
      trim: true,
    },
    customer_email: {
      type: String,
      required: true,
      match: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    },
    customer_mobile: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/,
    },
    p_info: {
      type: String,
      required: true,
      trim: true,
    },
    upi_txn_id: {
      type: String,
      required: false,
      trim: true,
    },
    status: {
      type: String,
      required: true,
      default: "pending",
    },
    user_id: {
      type: Schema.Types.ObjectId,
      required: false,
    },
    order_id: {
      type: Number,
      required: true,
    },
    remark: {
      type: String,
      required: false,
      trim: true,
    },
    udf1: {
      type: String,
      required: false,
    },
    udf2: {
      type: String,
      required: false,
    },
    udf3: {
      type: String,
      required: false,
    },
    redirect_url: {
      type: String,
      required: false,
      trim: true,
    },
    txnAt: {
      type: String,
      required: true,
    },
    merchant: {
      type: MerchantSchema,
      required: false,
    },
  },
  { timestamps: true } // adds createdAt, updatedAt automatically
);

export const UPITransactionModel = model<IUPITransaction>("UPITransaction", UPITransactionSchema);
