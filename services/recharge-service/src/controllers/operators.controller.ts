import expressAsyncHandler from "express-async-handler";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { Response } from "express";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import successMessage from "../lang/success.message";
import errorMessage from "../lang/error.message";
import { OperatorService, ProviderService } from "../repository/operators.repository";
import { CategoryService } from "../repository/categories.repository";
import { ObjectId, Types } from "mongoose";

export const CreateRechargeOperator = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let response: any;
    if (Array.isArray(req.body)) {
      response = await new OperatorService().bulkCreate(
        [...req.body].map(({ _id, ...i }) => ({
          ...i,
          category_id: i.category_id as ObjectId,
          provider: i.provider as ObjectId,
        }))
      );
    } else {
      const { operator, op_code, provider, commission, commission_type, category_id } = req.body;
      response = await new OperatorService().create({
        operator,
        op_code,
        provider,
        commission,
        commission_type,
        category_id,
      });
    }
    if (response instanceof Error) {
      throw new HttpError(errorMessage.OPERATOR_EXIST, 403);
    }
    successResponse(res, { message: successMessage.OPERATOR_CREATED });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const ListRechargeOperators = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const where: any = { ...req.query };
    console.log(where);

    if ("like" in where) {
      where["$or"] = [{ operator: { $regex: where.like, $options: "i" } }];
    }
    if ("skipKey" in where) {
      if (where.skipVal?.split(",")?.length > 1) {
        const skipValues = where.skipVal.split(",").map((v: any) => v.trim());
        where[where.skipKey] = { $nin: skipValues };
      } else where[where.skipKey] = { $ne: where.skipVal };
      delete where.skipKey;
      delete where.skipVal;
    }
    if ("id" in where) {
      where["_id"] = where.id;
      delete where.id;
    }

    if ("category_id" in where) {
      where.category_id = new Types.ObjectId(where.category_id);
    }
    const pageNumber = parseInt(where.page as string, 10) || 1;
    const limitNumber = parseInt(where.limit as string, 10) || 10;
    where.page = pageNumber;
    where.limit = limitNumber;
    const { data, count, error, status } = await new OperatorService().list({ ...where });
    const { data: Providers } = await new ProviderService().list({});
    const { data: Categories } = await new CategoryService().list({ page: 1, limit: 100 });
    if (error == "No Data found for this request") {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data: [], count: 0 });
    } else {
      if (error) {
        throw new HttpError(error, status);
      }
      const response: any = data?.map(({ _doc }: any) => ({
        ..._doc,
        category: Categories?.find((item: any) => String(item?._id) === String(_doc.category_id)),
        provider: Providers?.find((item: any) => String(item?._id) === String(_doc.provider)),
      }));

      successResponse(res, { message: successMessage.DATA_SUCCESS, data: response, count });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const getPlanOperator = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { category_id, operator } = req.query;

    const data: any = await new OperatorService().get({
      operator,
      category_id,
      status: "active",
      provider: { $in: ["68709352354ca0a5bdee5cf3", "686e04b5df06d65d995f525c"] },
    });
    const categoryData: any = await new CategoryService().getOp(
      operator as string,
      category_id as string,
      data?.provider
    );

    if (!categoryData) {
      throw new HttpError(errorMessage.NODATA, 404);
    }
    successResponse(res, { message: successMessage.DATA_SUCCESS, data: {categoryData,provider:data?.provider} });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const UpdateRechargeOperator = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const { provider, category_id } = req.body;
    const response = await new OperatorService().update(id, { status: "inactive" });
    const operatorData: any = await new OperatorService().get({ _id: id });
    const data = {
      operator: operatorData.operator,
      provider,
      category_id,
    };
    const updateOperator = await new OperatorService().updateOne(data);

    if (response instanceof Error) {
      throw new HttpError(errorMessage.OPERATOR_UPDATE_FAILED);
    }
    successResponse(res, { message: successMessage.OPERATOR_UPDATED });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const UpdateRechargeOneOperator = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const response = await new OperatorService().update(id, { ...req.body });
    if (response instanceof Error) {
      throw new HttpError(errorMessage.OPERATOR_UPDATE_FAILED);
    }
    successResponse(res, { message: successMessage.OPERATOR_UPDATED });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const DeleteRechargeOperator = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const response = await new OperatorService().delete(id);
    if (response instanceof Error) {
      throw new HttpError(errorMessage.OPERATOR_DELETE_FAILED);
    }
    successResponse(res, { message: successMessage.OPERATOR_DELETED });
  } catch (error: any) {
    throw new Error(error);
  }
});
