import { Document, model, Schema } from "mongoose";

export interface IUserCommision extends Document {
  recharge_id: Schema.Types.ObjectId;
  category_id: Schema.Types.ObjectId;
  amount: string;
  commission_amount: string;
}

const userCommisionSchema = new Schema<IUserCommision>(
  {
    recharge_id: { type: Schema.Types.ObjectId, ref: "recharge_entry", required: true },
    category_id: { type: Schema.Types.ObjectId, ref: "Category", required: true },
    amount: { type: String, required: true },
    commission_amount: { type: String, required: true },
  },
  {
    timestamps: true,
  }
);

export const UserCommisionHistory = model<IUserCommision>("user_commision_history", userCommisionSchema);
