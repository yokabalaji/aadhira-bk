import { Document, model, Schema } from "mongoose";

export interface IProvider extends Document {
  name: string;
  status: string;
  base_url: string;
}

var providerSchema = new Schema<IProvider>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    base_url: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      enum: ["active", "inactive"],
      default: "inactive",
    },
  },
  { timestamps: true }
);

//Export the model
export const Providers = model<IProvider>("Provider", providerSchema);
