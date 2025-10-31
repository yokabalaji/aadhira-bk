import expressAsyncHandler from "express-async-handler";
import { Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { AdminRepository } from "../repository/admin.repository";
import errorMessage from "../lang/error.message";
import bcrypt from "bcrypt";
import successMessage from "../lang/success.message";
import jwtConfig from "@aathiraa/common/dist/utils/jwt.config";
import useApi from "@aathiraa/common/dist/utils/CommunicationManager";

export const login = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { email, password } = req.body;
  try {
    const user = await new AdminRepository().get({ email });
    if (user instanceof Error) {
      throw new HttpError(user as any);
    }
    if (!user) {
      throw new HttpError(errorMessage.NO_USER, 404);
    } else if (!(await bcrypt.compare(password, user.password))) {
      throw new HttpError(errorMessage.PASSWORD_INCORRECT, 400);
    } else if (user.status === "inactive") {
      throw new HttpError(errorMessage.USER_INACTIVE, 403);
    } else {
      successResponse(res, {
        message: successMessage.LOGIN_SUCCESS,
        token: jwtConfig(
          {
            id: user.id,
            type: user.is_super_admin ? "super_admin" : "admin",
            is_super_admin: user.is_super_admin,
          },
          "3h"
        ),
        data: {
          _id: user.id,
          name: user.name,
          role: user.role,
          is_super_admin: user.is_super_admin,
          email: user.email,
          wallet: user.wallet,
        },
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const listAdmin = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let where = { ...req.query };
    if (where.like) {
      where["$or"] = [
        { name: { $regex: where.like, $options: "i" } },
        { email: { $regex: where.like, $options: "i" } },
        { mobile: { $regex: where.like, $options: "i" } },
      ];
    }

    const { data, count, error, status } = await new AdminRepository().list({
      ...where,
      is_super_admin: false,
      fields: "-password,-is_super,-__v",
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
// export const listAdminwithSuperAdmin = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
//   try {
//     let where = { ...req.query };
//     if (where.like) {
//       where["$or"] = [
//         { name: { $regex: where.like, $options: "i" } },
//         { email: { $regex: where.like, $options: "i" } },
//         { mobile: { $regex: where.like, $options: "i" } },
//       ];
//     }

//     const { data, count, error, status } = await new AdminRepository().list({
//       ...where,
//       // is_super_admin: where.is_super_admin ?? false,
//       fields: "-password,-is_super,-__v",
//     });
//     if (error) {
//       throw new HttpError(error, status);
//     }
//     successResponse(res, {
//       message: successMessage.DATA_SUCCESS,
//       data,
//       count,
//     });
//   } catch (error: any) {
//     throw new Error(error);
//   }
// });

export const getAdmin = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const data = await new AdminRepository().get({ _id: req.params.id });
    if (data) {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createAdmin = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { name } = req.body;
    const checkRole = await new AdminRepository().get({ name });
    if (checkRole) {
      throw new HttpError(errorMessage.ADMIN_EXIST);
    }
    const roleCreate = await new AdminRepository().create(req.body);
    if (roleCreate) {
      successResponse(res, {
        message: successMessage.ADMIN_CREATE,
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const updateAdmin = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new AdminRepository().get({ _id: id });
    if (data) {
      await new AdminRepository().update(id, {
        ...req.body,
        // password: password ?? data.password,
      });
      successResponse(res, { message: successMessage.ADMIN_UPDATE });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const deleteAdmin = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new AdminRepository().get({ _id: id });
    if (data) {
      await new AdminRepository().delete(id);
      successResponse(res, { message: successMessage.ROLE_DELETE });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const updateAdminWallet = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { amount } = req.body;
    const { id } = req.params;
    const adminRepository = new AdminRepository();
    const admin = await adminRepository.get({ _id: id });
    if (admin instanceof Error) {
      throw admin;
    }
    const response =
      !!admin && (await adminRepository.update(id, { wallet: Number(admin.wallet) + Number(amount) }));
    if (response) {
      successResponse(res, { message: successMessage.WALLET_UPDATED });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const adminWalletBalance = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const admin = await new AdminRepository().get({ _id: id });
    if (admin instanceof Error) {
      throw admin;
    }
    successResponse(res, { message: successMessage.WALLET_FETCHED, data: { balance: admin?.wallet } });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const countApi = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, type } = req.user;
    const { USER_PORT, BASE_URL, PROPERTY_PORT } = process.env;
    const userBaseUrl = `${BASE_URL}${USER_PORT}`;
    const propertyBaseUrl = `${BASE_URL}${PROPERTY_PORT}`;
    let userCount: any;
    let adminCount: any;
    let propertyCount: any;
    // const { id } = req.params;
    userCount = await useApi(req, "userCount", {
      baseURL: userBaseUrl,
      params: { id: id, type: type },
    });
    if (type === "super_admin") {
      adminCount = await new AdminRepository().adminCount();
      propertyCount = await useApi(req, "propertyCount", {
        baseURL: propertyBaseUrl,
      });
    }

    successResponse(res, {
      message: "Dashboard Count fetched Successfully",
      data: {
        adminCount,
        userCount: userCount?.data?.userCount,
        propertyCount: {...propertyCount?.data},
      },
    });
  } catch (error: any) {
    throw new Error(error);
  }
});
