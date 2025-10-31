import { Document, model, Schema, Types } from "mongoose";

export interface IJob extends Document {
  title: string;
  description: string;
  company: string;
  address: string;
  salary?: number;
  job_type: "Full-Time" | "Part-Time" | "All";
  posted_by: Types.ObjectId;
  number_of_openings: number;
  skills: string[];
  monthly_income: number;
  anual_income: number;
  experience: "0-1" | "1-3" | "2-3" | "3-5" | "5+";
  state: string;
  schedule: "Day shift" | "Night shift" | "Morning shift" | "Rotational shift";
  district: string;
  job_poster_number: string;
  job_poster_name: string;
  qualification: string[];
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const jobPostingSchema = new Schema<IJob>(
  {
    title: { type: String, required: true, index: true },
    description: { type: String, required: true },
    company: { type: String, required: true },
    number_of_openings: { type: Number, required: true },
    address: { type: String, required: true },
    monthly_income: { type: Number, required: true },
    job_poster_number: { type: String, required: true },
    job_poster_name: { type: String, required: true },
    anual_income: { type: Number, required: true },
    job_type: {
      type: String,
      required: true,
      enum: ["Full-Time", "Part-Time", "All"],
    },
    posted_by: { type: Schema.Types.ObjectId, ref: "User", required: false },
    skills: { type: [String], required: true },
    experience: {
      type: String,
      required: true,
      enum: ["0-1", "1-3", "2-3", "3-5", "5+"],
    },
    state: { type: String, required: true },
    schedule: {
      type: String,
      enum: ["Day shift", "Night shift", "Morning shift", "Rotational shift"],
      required: true,
    },
    district: { type: String, required: true },
    qualification: {
      type: [String],
      required: true,
    },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Job = model<IJob>("Job", jobPostingSchema);
