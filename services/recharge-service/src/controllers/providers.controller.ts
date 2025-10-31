import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import expressAsyncHandler from "express-async-handler";
import { Response } from "express";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import successMessage from "../lang/success.message";
import { OperatorService, ProviderService } from "../repository/operators.repository";

export const listProviders = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let where = req.query;
    if (where.like) {
      where["$or"] = [
        { name: { $regex: where.like, $options: "i" } },
        { status: { $regex: where.like, $options: "i" } },
        { base_url: { $regex: where.like, $options: "i" } },
      ];
    }
    const { data, count, error, status }: any = await new ProviderService().list({
      ...where,
    });
    if (error) {
      throw new HttpError(error, status);
    }
    successResponse(res, {
      message: successMessage.DATA_SUCCESS,
      data: data.map(({ _id, name, status }: any) => ({ _id, name, status })),
      count,
    });
  } catch (error: any) {
    console.log("Error on creating category", error);
  }
});

export const OperatorActiveProviders = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id }: any = req.params;
    const { provider }: any = req.body;

    const operatorStatus: any = await new OperatorService().get({ _id: id });
    if (operatorStatus == null || operatorStatus instanceof Error) {
      throw new HttpError(operatorStatus);
    }

    const providerStatus: any = await new OperatorService().get({
      operator: operatorStatus?.operator,
      provider,
    });
    if (providerStatus == null || providerStatus instanceof Error) {
      throw new HttpError(providerStatus);
    }

    await new OperatorService().update(id, { status: "inactive" });
    await new OperatorService().update(providerStatus._id, { status: "active" });

    successResponse(res, { message: `${providerStatus?.operator} is activated` });
  } catch (error: any) {
    throw new Error(error);
  }
});
