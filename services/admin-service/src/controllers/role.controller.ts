import expressAsyncHandler from "express-async-handler";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { RoleRepository } from "../repository/role.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import successMessage from "../lang/success.message";
import errorMessage from "../lang/error.message";
import { AdminRepository } from "../repository/admin.repository";

export const listRole = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  let where = req.query;
  if (where.like) {
    where["$or"] = [{ name: { $regex: where.like, $options: "i" } }];
  }

  const { data, count, error, status } = await new RoleRepository().list({
    name: { $ne: "Super Admin" },
    ...where,
  });
  if (error) {
    throw new HttpError(error, status);
  }

  if (count == 0) {
    successResponse(res, {
      message: successMessage.DATA_SUCCESS,
      data: [],
      count,
    });
  } else {
    successResponse(res, {
      message: successMessage.DATA_SUCCESS,
      data,
      count,
    });
  }
});

export const getRole = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const data = await new RoleRepository().get({ _id: req.params.id });
    if (data) {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createRole = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name } = req.body;
    const checkRole = await new RoleRepository().get({ name });
    if (checkRole) {
      throw new HttpError(errorMessage.ROLE_EXIST);
    }
    const roleCreate: any = await new RoleRepository().create(req.body);
    if (roleCreate instanceof Error) {
      throw roleCreate;
    } else {
      successResponse(res, {
        message: successMessage.ROLE_CREATE,
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const updateRole = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new RoleRepository().get({ _id: id });
    if (data) {
      await new RoleRepository().update(id, req.body);
      successResponse(res, { message: successMessage.ROLE_UPDATE });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const deleteRole = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new RoleRepository().get({ _id: id });
    if (data) {
      const getAdmin = await new AdminRepository().get({ role: id });
      if (getAdmin) {
        throw new HttpError(errorMessage.DELETE_DATA);
      } else {
        await new RoleRepository().delete(id);
        successResponse(res, { message: successMessage.ROLE_DELETE });
      }
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});
