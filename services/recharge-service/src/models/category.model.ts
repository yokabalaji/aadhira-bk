import { Document, model, Schema } from "mongoose";

export interface ICategory extends Document {
  name: string;
  status: string;
}

var categorySchema = new Schema<ICategory>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
    },
    status: { type: String, enum: ["active", "inactive"], default: "active" },
  },
  { timestamps: true }
);

export const Categories = model<ICategory>("Category", categorySchema);
