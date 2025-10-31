import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { Response } from "express";
import expressAsyncHandler from "express-async-handler";
import { CategoryService } from "../repository/categories.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import successMessage from "../lang/success.message";

export const listCategories = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let where = req.query;
    if ("like" in where) {
      where["$or"] = [
        { name: { $regex: where.like, $options: "i" } },
        { status: { $regex: where.like, $options: "i" } },
      ];
    }

    const { data, count, error, status } = await new CategoryService().list({
      ...where,
    });
    if (error) {
      throw new HttpError(error, status);
    }
    successResponse(res, {
      message: successMessage.DATA_SUCCESS,
      data,
      count,
    });
  } catch (error: any) {
    console.log("Error on creating category", error);
  }
});
