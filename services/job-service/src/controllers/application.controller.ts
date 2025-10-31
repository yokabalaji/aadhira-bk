import expressAsyncHandler from "express-async-handler";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";

export const listApplication = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const createApplication = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const deleteApplication = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});
