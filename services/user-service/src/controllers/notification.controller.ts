import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { Response } from "express";
import expressAsyncHandler from "express-async-handler";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { UserNotificationRepository } from "../repository/user.repository";
import { IUserNotification } from "../models/user.notification.modal";
import { Types } from "mongoose";

export const CreateUserNotification = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, type } = req.user;
    const data: IUserNotification = req.body;
    const userId = new Types.ObjectId(id);

    const response = await new UserNotificationRepository().create({
      ...data,
      user_id: userId,
    });
    if (response instanceof Error) {
      throw new HttpError("Failed creating notification.");
    }
    successResponse(res, { message: "Notification created successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const CreateNotification = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.user;
    if (Array.isArray(req.body)) {
      const response = await new UserNotificationRepository().bulkCreate(
        [...req.body].map((notification) => ({ ...notification, user_id: id }))
      );
      if (response instanceof Error) {
        throw new HttpError("Failed creating multiple notification.");
      }
    } else {
      const response = await new UserNotificationRepository().create({ ...req.body, user_id: id });
      if (response instanceof Error) {
        throw new HttpError("Failed creating notification.");
      }
    }
    successResponse(res, { message: "Notification created successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const NotificationCount = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const where = { ...(req.query || {}) };
    const { id: user_id } = req.user;
    const { count = 0 } = await new UserNotificationRepository().list({ ...where, user_id, read:false });
    successResponse(res, { message: "Notification count fetched", count });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const ListUserNotifications = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.user;
    const where = { ...(req.query || {}) };
    let response: any = await new UserNotificationRepository().list({ user_id: id, ...where });
    if (response instanceof Error || "error" in response) {
      response = { message: response.error || "No data available.", data: [] };
    }
    successResponse(res, { message: "Notification fetched successfully", ...response });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const UpdateUserNotifications = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { read } = req.body;
    const response = await new UserNotificationRepository().update(id, { read });
    if (response instanceof Error) {
      throw new HttpError("Notification not found", 404);
    }
    successResponse(res, { message: "Notification updated successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const DeleteUserNotification = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const response = await new UserNotificationRepository().delete(req.params.id);
    if (response instanceof Error) {
      throw new HttpError("Failed deleting notification.");
    }
    successResponse(res, { message: "Notification deleted successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const BulkUpdateUserNotifications = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const { id: user_id } = req.user;
      const response = await new UserNotificationRepository().updateAll({ user_id }, { read: true });
      if (response instanceof Error) {
        throw new HttpError("Notification not found", 404);
      }
      successResponse(res, { message: "Notification updated successfully." });
    } catch (error: any) {
      throw new Error(error);
    }
  }
);

export const BulkDeleteUserNotification = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id: user_id } = req.user;
    const response = await new UserNotificationRepository().deleteAll({ user_id });
    if (response instanceof Error) {
      throw new HttpError("Failed deleting all notifications.");
    }
    successResponse(res, { message: "All notifications deleted successfully." });
  } catch (error: any) {
    throw new Error(error);
  }
});
