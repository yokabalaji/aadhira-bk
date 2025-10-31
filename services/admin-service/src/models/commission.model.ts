import { Document, Schema, connection } from "mongoose";

export interface ICommission extends Document {
  admin_id: Schema.Types.ObjectId;
  operator_id: Schema.Types.ObjectId;
  provider_id: Schema.Types.ObjectId;
  category_id: Schema.Types.ObjectId;
  admin_commission: Number;
  super_admin_commission: Number;
  total_commission: Number;
  commission_type: String;
}

const CommissionSchema = new Schema<ICommission>({
  admin_id: {
    type: Schema.Types.ObjectId,
    ref: "Admin",
    required: true,
  },
  operator_id: {
    type: Schema.Types.ObjectId,
    ref: "Operator",
    required: true,
  },
  provider_id: {
    type: Schema.Types.ObjectId,
    ref: "Provider",
    required: true,
  },
  category_id: {
    type: Schema.Types.ObjectId,
    ref: "Category",
    required: true,
  },
  admin_commission: {
    type: Number,
    required: true,
  },
  super_admin_commission: {
    type: Number,
    required: true,
  },
  total_commission: {
    type: Number,
    required: true,
  },
  commission_type: {
    type: String,
    enum: ["rupee", "percentage"],
    required: true,
    default: "percentage",
  },
});

export const Commission = connection
  .useDb("recharge-service", { useCache: true })
  .model("Commission", CommissionSchema);
