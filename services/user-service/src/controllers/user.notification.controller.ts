import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { Response } from "express";
import expressAsyncHandler from "express-async-handler";
import { NotificationSettingRepository, UserNotificationSettingsRepository } from "../repository/user.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
export const CreateUserNotificationSettings = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const response = await new UserNotificationSettingsRepository().create({ ...req.body });
    if (response instanceof Error) {
      throw new HttpError("Failed creating notification.");
    }
    successResponse(res, { message: "Notification created successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const ListUserNotificationSettings = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.user;
    const response: any = await new UserNotificationSettingsRepository().list({ user_id: id });
    if (response instanceof Error || "error" in response) {
      successResponse(res, { message: "No Data Found", data: [] });
    } else {
      const data = [];
      for (const { notification_id, status, _id, createdAt: created_at } of response.data) {
        const providerStatus: any = await new NotificationSettingRepository().get({ _id: notification_id });
        if (!providerStatus._doc || providerStatus instanceof Error) {
          throw new HttpError(`No data available. Error: ${providerStatus}`);
        }
        data.push({ ...providerStatus._doc, status, _id, created_at });
      }
  
      successResponse(res, { message: "Notification fetched successfullys", data, count: response.count });
    }

  } catch (error: any) {
    throw new Error(error);
  }
});

export const UpdateUserNotificationSettings = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id: user_id } = req.user;
    const { status } = req.body;
    const response = await new UserNotificationSettingsRepository().update(req.params.id, { user_id , status });
    if (response instanceof Error) {
      throw new HttpError("Notification not found", 404);
    }
    successResponse(res, { message: "Notification updated successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const UserNotificationSettings = async (user_id: String) => {
  try {
    const { data: allNotifications }:any = await new NotificationSettingRepository().list({});
    if (Array.isArray(allNotifications)) {
      const notificationList = allNotifications.map(async ({ _id }) => {
        const response = await new UserNotificationSettingsRepository().create({
          user_id,
          notification_id: _id,
        });
        if (response instanceof Error) {
          throw new HttpError("Failed creating notification.");
        }
        return response;
      });
      return Promise.all([ ...notificationList]);
    };
  } catch (error: any) {
    throw new Error(error);
  }
};
