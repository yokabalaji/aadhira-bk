import { Document, model, Schema } from "mongoose";

export interface IState extends Document {
  state: string;
  state_id: number;
}

export interface IDistrict extends Document {
  district: string;
  district_id: number;
  state_id: number;
}

let locationStateSchema = new Schema<IState>(
  {
    state: {
      type: String,
      required: true,
    },
    state_id: {
      type: Number,
      required: true,
      unique: true,
    },
  },
  { timestamps: true }
);

let districtSchema = new Schema<IDistrict>({
  district: {
    type: String,
    required: true,
  },
  district_id: {
    type: Number,
    required: true,
  },
  state_id: {
    type: Number,
    required: true,
  },
});

export const StateLocation = model<IState>("State", locationStateSchema);
export const DistrictLocation = model<IDistrict>("District", districtSchema);
