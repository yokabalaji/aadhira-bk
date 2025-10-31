import { Schema, model, Document, Types } from "mongoose";

export interface ISender extends Document {
  senderName: string;
  senderMobileNo: string;
  senderID: string;
  user_id?: Types.ObjectId;
  senderGender: string;
  dmtUseLimit: number;
  isVerified: boolean;
  createdAt?: Date;
  updatedAt?: Date;
}

const SenderSchema = new Schema<ISender>(
  {
    senderName: {
      type: String,
      required: true,
      trim: true,
    },
    senderMobileNo: {
      type: String,
      required: true,
      match: /^[0-9]{10}$/,
    },
    user_id: { type: Schema.Types.ObjectId, ref: "User" },
    senderID: {
      type: String,
      required: true,
      unique: true,
    },
    senderGender: {
      type: String,
      required: true,
    },
    dmtUseLimit: {
      type: Number,
      default: 0,
    },
    isVerified: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

export const SenderModel = model<ISender>("Sender", SenderSchema);
