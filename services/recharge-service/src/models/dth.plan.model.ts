import { Document, model, Schema } from "mongoose";

interface IPricing {
  Amount: string;
  Month: string;
}

interface IPlanDetail {
  PlanName: string;
  Channels: string;
  PaidChannels: string;
  HdChannels: string;
  last_update: string;
  PricingList: IPricing[];
}

interface ICombo {
  Language: string;
  PackCount: string;
  Details: IPlanDetail[];
}

interface IData {
  Operator: string;
  data: {
    Combo: ICombo[];
  };
  txid: number;
}

export interface IDthData extends Document {
  data: IData;
}

const dthDataSchema = new Schema<IDthData>(
  {
    data: {
      Operator: { type: String, required: true },
      data: {
        Combo: [
          {
            Language: { type: String, required: true },
            PackCount: { type: String, required: true },
            Details: [
              {
                PlanName: { type: String, required: true },
                Channels: { type: String, required: true },
                PaidChannels: { type: String, required: true },
                HdChannels: { type: String, required: true },
                last_update: { type: String, required: true },
                PricingList: [
                  {
                    Amount: { type: String, required: true },
                    Month: { type: String, required: true },
                  },
                ],
              },
            ],
          },
        ],
      },
      txid: { type: Number, required: true },
    },
  },
  { timestamps: true, collection: "dth_plan_data" }
);

export const DthDataModel = model<IDthData>("dth_plan_data", dthDataSchema);
