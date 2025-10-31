import { Document, model, Schema } from "mongoose";

export interface INotificationSetting extends Document {
  title: string;
  setting: string;
  desc: string;
};

const notificationSettingSchema = new Schema<INotificationSetting>({
    title: {
      type: String,
      required: true,
    },
    setting: {
      type: String,
      required: true,
    },
    desc: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

export const NotificationSetting = model<INotificationSetting>("notification_setting", notificationSettingSchema);