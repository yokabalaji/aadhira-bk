import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { Response } from "express";
import expressAsyncHandler from "express-async-handler";
import { StateRepository } from "../repository/state.repository";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import successMessage from "../lang/success.message";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { DistrictRepository } from "../repository/district.repository";

export const listState = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const where: any = { ...req.query, sort: "state" };

    if (where.like) {
      where["$or"] = [{ state: { $regex: where.like, $options: "i" } }];
    }

    const { data, count, error, status } = await new StateRepository().list(where);

    if (error === "No Data found for this request") {
      successResponse(res, { message: successMessage.DATA_SUCCESS, count: 0, data: [] });
    } else {
      if (error) {
        throw new HttpError(error, status);
      }

      successResponse(res, {
        message: successMessage.DATA_SUCCESS,
        data,
        count,
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createState = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let response: any = {};

    if (Array.isArray(req.body)) {
      response = await new StateRepository().bulkCreate([...req.body]);
    } else {
      response = await new StateRepository().create({ ...req.body });
    }

    if (response instanceof Error) {
      throw new HttpError(response as any);
    }

    successResponse(res, {
      message: successMessage.STATE_CREATED,
    });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const listDistrict = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const where: any = { ...req.query, sort: "district" };

    if (where.like) {
      where["$or"] = [{ district: { $regex: where.like, $options: "i" } }];
    }

    const { data, count, error, status } = await new DistrictRepository().list(where);

    if (error === "No Data found for this request") {
      successResponse(res, { message: successMessage.DATA_SUCCESS, count: 0, data: [] });
    } else {
      if (error) {
        throw new HttpError(error, status);
      }

      successResponse(res, {
        message: successMessage.DATA_SUCCESS,
        data,
        count,
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createDistrict = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let response: any = {};

    if (Array.isArray(req.body)) {
      response = await new DistrictRepository().bulkCreate([...req.body]);
    } else {
      response = await new DistrictRepository().create({ ...req.body });
    }

    if (response instanceof Error) {
      throw new HttpError(response as any);
    }

    successResponse(res, {
      message: successMessage.DISTRICT_CREATED,
    });
  } catch (error: any) {
    throw new Error(error);
  }
});
