import { Document, model, Schema } from "mongoose";

export interface IApplication extends Document {
  user_id: string;
  job_id: Schema.Types.ObjectId;
  createdAt: Date;
  isActive: boolean;
}

var applicationSchema = new Schema<IApplication>({
  user_id: {
    type: String,
    required: true,
    index: true,
  },
  job_id: {
    type: Schema.Types.ObjectId,
    required: true,
    ref: "Job",
  },
  isActive: {
    type: Boolean,
    required: true,
    default: true,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
});

// Export the model
export const Job = model<IApplication>("Application", applicationSchema);
