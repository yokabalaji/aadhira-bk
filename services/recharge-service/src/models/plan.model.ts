import { Document, model, Schema } from "mongoose";

export interface IPlan extends Document {
  operator: string;
  category: string;
  rs: string;
  validity: string;
  desc: string;
  last_update: string;
  additionalFields?: Record<string, any>;
}

const planSchema = new Schema<IPlan>(
  {
    operator: { type: String, required: false },
    category: { type: String, required: false },
    rs: { type: String, required: false },
    validity: { type: String, required: false },
    desc: { type: String, required: false },
    last_update: { type: String, required: false },
    additionalFields: { type: Schema.Types.Mixed, required: false },
  },
  { timestamps: true }
);

export const PlanModel = model<IPlan>("recharge_plan", planSchema);
