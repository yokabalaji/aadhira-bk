import { Document, model, Schema, Types } from "mongoose";

export interface IHistory extends Document {
  user_id: Types.ObjectId;
  txnid: string;
  admin_id: Types.ObjectId;
  to_user?: Types.ObjectId;
  from_user?: Types.ObjectId;
  service_name: string;
  actual_amount?: number;
  pay_amount?: number;
  provider?: Types.ObjectId;
  category?: Types.ObjectId;
  bene_user?:Types.ObjectId;
  order_id?: string;
  recharge_type?: string;
  operator_name?: string;
  recharge_number?: string;
  commission_amount?: number;
  reference_id?: Types.ObjectId;
  reference_type?: string;
  dispute_status?: string;
  createdAt: Date;
  updatedAt: Date;
}

const historySchema = new Schema<IHistory>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    txnid: {
      type: String,
      required: false,
    },
    to_user: {
      type: Schema.Types.ObjectId,
      required: false,
    },
    bene_user: {
      type: Schema.Types.ObjectId,
      required: false,
    },
    admin_id: {
      type: Schema.Types.ObjectId,
      ref: "admin",
      required: false,
    },
    from_user: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: false,
    },
    service_name: {
      type: String,
      required: true,
      enum: ["Recharge", "Fund_service"],
    },
    recharge_number: {
      type: String,
      required: false,
    },
    actual_amount: {
      type: Number,
      required: false,
    },
    pay_amount: {
      type: Number,
      required: false,
    },
    recharge_type: {
      type: String,
      required: false,
    },
    commission_amount: {
      type: Number,
      required: false,
    },
    provider: {
      type: Schema.Types.ObjectId,
      ref: "providers",
      required: false,
    },
    category: {
      type: Schema.Types.ObjectId,
      ref: "categories",
      required: false,
    },
    order_id: {
      type: String,
      required: false,
    },
    operator_name: {
      type: String,
      required: false,
    },
    reference_id: {
      type: Schema.Types.ObjectId,
      refPath: "reference_type",
      required: false,
    },
    reference_type: {
      type: String,
      required: false,
      enum: ["recharge_history", "Payment", "Transfer", "Other"],
    },
    dispute_status: {
      type: String,
      enum: ["pending", "in_review", "resolved", "rejected", "refund_initiated", "refund_completed", "closed"],
      default: "pending",
    },
  },
  { timestamps: true }
);

export const History = model<IHistory>("History", historySchema);
