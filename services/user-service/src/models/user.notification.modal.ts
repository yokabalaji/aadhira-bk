import { Document, model, Schema, Types } from "mongoose";

export interface IUserNotification extends Document {
  user_id: string | undefined | Types.ObjectId;
  title: string;
  desc: string;
  type: string;
  status: "pending" | "success" | "failed";
  read: boolean;
}

const UserNotificationSchema = new Schema<IUserNotification>(
  {
    user_id: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      required: true,
    },
    desc: {
      type: String,
      required: true,
    },
    type: {
      type: String,
      required: true,
    },
    status: {
      type: String,
      required: true,
      enum: ["pending", "success", "failed"],
    },
    read: {
      type: Boolean,
      required: true,
      default: false,
    },
  },
  {
    timestamps: true,
  }
);

export const UserNotification = model<IUserNotification>("user_notification", UserNotificationSchema);
