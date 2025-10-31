import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { Response } from "express";
import expressAsyncHandler from "express-async-handler";
import { CommissionService } from "../repository/commission.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import successMessage from "../lang/success.message";

export const CreateCommission = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let response: any = {};
    if (Array.isArray(req.body)) {
      response = await new CommissionService().bulkCreate([...req.body]);
    } else {
      response = await new CommissionService().create({ ...req.body });
    }
    if (response instanceof Error) {
      throw new HttpError("Failed creating commission for admin user");
    }
    successResponse(res, { message: "Commission has been created for admin" });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const ListCommissions = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { type } = req.user;
    const where = req.query;
    const { data, count, error, status }: any = await new CommissionService().listAllCommissions(where);
    if (error) {
      throw new HttpError(error, status);
    }

    let filteredData = data;
    if (type !== "super_admin") {
      filteredData = data.map((item: any) => {
        const {
          super_admin_commission,
          total_commission,
          provider_id,
          provider,
          category_id,
          operator_id,
          ...rest
        } = item;
        return rest;
      });
    } else {
      filteredData = data.map((item: any) => {
        const { provider_id, category_id, operator_id, ...rest } = item;
        return rest;
      });
    }

    successResponse(res, { message: successMessage.DATA_SUCCESS, data: filteredData, count }, status);
  } catch (error: any) {
    console.log("Error on creating category", error);
  }
});

export const UpdateCommission = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const where = { ...req.body };
    const { id } = req.params;
    const response = await new CommissionService().update(id, where);
    if (response instanceof Error) {
      throw new HttpError("Failed updating commission for admin user");
    }
    successResponse(res, { message: "Commission has been updated successfully" });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const DeleteCommission = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const response = await new CommissionService().delete(id);
    if (response instanceof Error) {
      throw new HttpError("Failed to delete commission for an admin user.");
    }
    successResponse(res, { message: "Commission Deleted Successfully" });
  } catch (error: any) {
    throw new Error(error);
  }
});
