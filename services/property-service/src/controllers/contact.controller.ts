import expressAsyncHandler from "express-async-handler";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { ContactRepository } from "../repository/contact.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import successMessage from "../lang/success.message";
import { Repository } from "@aathiraa/common/dist/utils/Repository";

import { Property } from "../models/property.model";
import { Contact } from "../models/contact.model";

export const listContact = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.user;
    let where = { ...req.query };
    const { data, count, error, status } = await new Repository(Contact, [
      { path: Property, match: { owner: id } },
    ]).list({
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
    throw new Error(error);
  }
});

export const createContact = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const deleteContact = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});
