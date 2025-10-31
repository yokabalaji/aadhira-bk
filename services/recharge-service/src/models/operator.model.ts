import { Document, model, Schema } from "mongoose";

export interface IOperator extends Document {
  operator: string;
  op_code: string;
  provider: Schema.Types.ObjectId;
  commission?: string;
  commission_type?: string;
  status?: string;
  category_id: Schema.Types.ObjectId;
}

var opSchema = new Schema<IOperator>(
  {
    operator: {
      type: String,
      required: true,
      index: true,
    },
    op_code: {
      type: String,
      required: true,
    },
    provider: {
      type: Schema.Types.ObjectId,
      ref: "Provider",
      required: true,
    },
    category_id: {
      type: Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "inactive",
    },
    commission: {
      type: String,
      required: true,
      default: "0",
    },
    commission_type: {
      type: String,
      enum: ["rupee", "percentage"],
      required: true,
      default: "percentage",
    },
  },
  {
    timestamps: true,
  }
);

//Export the model

export const Operators = model<IOperator>("Operator", opSchema);
