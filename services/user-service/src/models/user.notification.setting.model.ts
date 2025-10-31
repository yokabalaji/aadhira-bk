import { Document, model, Schema } from "mongoose";

export interface IUserNotificationSetting extends Document {
  _id: Schema.Types.ObjectId;
  user_id: Schema.Types.ObjectId;
  notification_id: Schema.Types.ObjectId;
  status: boolean;
}

const userNotifiactionSettingSchema = new Schema<IUserNotificationSetting>(
  {
    user_id: { type: Schema.Types.ObjectId },
    notification_id: {
      type: Schema.Types.ObjectId,
      ref: "notification_setting",
      required: true,
    },
    status: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const UserNotificationSetting = model<IUserNotificationSetting>(
  "user_notification_setting",
  userNotifiactionSettingSchema
);
