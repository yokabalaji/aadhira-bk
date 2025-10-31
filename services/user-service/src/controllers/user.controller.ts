import expressAsyncHandler from "express-async-handler";
import { Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { UserRepository } from "../repository/user.repository";
import successMessage from "../lang/success.message";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { checkEmailregex, checkMobileregex } from "../utils/regex";
import errorMessage from "../lang/error.message";
import bcrypt from "bcrypt";
import fileUpload from "../helper/file.upload";
import ImageStorage from "../storage/image.storage";
import sharp from "sharp";

export const listUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let where = { ...req.query };
    if (where.like) {
      where["$or"] = [
        { name: { $regex: where.like, $options: "i" } },
        { email: { $regex: where.like, $options: "i" } },
        { mobile: { $regex: where.like, $options: "i" } },
      ];
    }
    const { count, data, error } = await new UserRepository().list({
      ...where,
      sort: "desc",
      fields: "-password,-__v,-updatedAt",
    });
    let response: any;
    if (!!error) {
      response = { message: error, data: [] };
    } else {
      response = {
        message: successMessage.DATA_SUCCESS,
        data,
        count,
      };
    }
    successResponse(res, response);
  } catch (error: any) {
    throw new Error(error);
  }
});

export const getUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const user = await new UserRepository().get({ _id: req.params.id });
    if (user instanceof Error) {
      throw new HttpError("User not found");
    }
    successResponse(res, { message: successMessage.DATA_SUCCESS, data: user });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { mobile, email } = req.body;
    if (!!email) {
      checkEmailregex(email);
    }
    if (!!mobile) {
      checkMobileregex(mobile);
    }
    const emailExists = await new UserRepository().get({ email });
    const mobileExists = await new UserRepository().get({ mobile });
    if (!!emailExists) {
      throw new HttpError(errorMessage.EMAIL_EXIST);
    } else if (!!mobileExists) {
      throw new HttpError(errorMessage.MOBILE_EXIST);
    } else {
      const response = await new UserRepository().create(req.body);
      
      if (response instanceof Error) {
        throw new HttpError(response as any);
      }
    }

    successResponse(res, { message: "User Created successfully" });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const updateUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const body = { ...req.body };
    const { id: _id } = req.params;

    const user: any = await new UserRepository().get({ _id });
    if (!user || user instanceof Error) throw new HttpError(errorMessage.NO_USER);

    if ("email" in body || "mobile" in body) {
      const userExists: any = {};
      if (!!body.email) userExists.email = await new UserRepository().get({ email: body.email });
      if (!!body.mobile) userExists.mobile = await new UserRepository().get({ mobile: body.mobile });
      if (!!userExists.email || !!userExists.mobile) {
        throw new HttpError(`User already exists with same ${!!userExists.email ? "email" : "mobile number"}`, 409);
      }
    }

    if (body.removeImage) body.image = "";

    if (!!Object.values(body)?.length) {
      const response = await new UserRepository().update(user._id, { ...body });
      if (!!response) successResponse(res, { message: "User updated Successfully" });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const deleteUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id } = req.params;
  const user: any = await new UserRepository().get({ _id: id });
  if (!user) {
    throw new HttpError(errorMessage.NO_USER);
  }
  await new UserRepository().delete(user?._id);
  successResponse(res, { message: "User Deleted Successfully" });
});

export const updatePassword = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const { id: _id } = req.params;
    const user: any = await new UserRepository().get({ _id });
    if (!user) {
      throw new HttpError(errorMessage.NO_USER);
    }
    const verify = await bcrypt.compare(currentPassword, user.password);
    if (verify) {
      const saltRounds = await bcrypt.genSalt(10);
      const password = await bcrypt.hash(newPassword, saltRounds);
      const response = await new UserRepository().update(user._id, { password });
      if (!!response) {
        successResponse(res, { message: "Password updated successfully" });
      }
    } else {
      throw new HttpError(errorMessage.CURRENT_PASSWORD_INCORRECT);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const removeProfilePic = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const updateWallet = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { amount } = req.body;
    const { id } = req.params;
    const userRepository = new UserRepository();
    const user = await userRepository.get({ _id: id });
    if (user instanceof Error) {
      throw user;
    }
    const response = !!user && (await userRepository.update(id, { wallet: Number(user.wallet) + Number(amount) }));
    const userData = await userRepository.get({ _id: id });
    if (response) {
      successResponse(res, { message: successMessage.WALLET_UPDATED, data: userData });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const userWalletBalance = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const user = await new UserRepository().get({ _id: id });
    if (user instanceof Error) {
      throw user;
    }
    successResponse(res, { message: successMessage.WALLET_FETCH, data: { balance: user?.wallet } });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const uploadUserImage = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.file) {
      throw new HttpError("No file uploaded", 400);
    }

    const file = req.file;

    try {
      const buffer = await sharp(file.buffer).webp().toBuffer();
      const imageUrl = await fileUpload(new ImageStorage(buffer, "Users"));

      successResponse(res, {
        message: "Image uploaded successfully",
        data: { image_url: imageUrl },
      });
    } catch (err) {
      console.error("Error processing file:", file.originalname, err);
      throw new HttpError(`Failed to process image ${file.originalname}`, 500);
    }
  } catch (error: any) {
    console.error("Upload error:", error);
    throw new Error(error);
  }
});

export const userCount = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {id ,type }=req.user;
    let userCount;
if(type==="super_admin"){
     userCount = await new UserRepository().userCount();
}else if(type==="admin"){
  userCount=await new UserRepository().adminUserCount(id);
}
    if (userCount instanceof Error) {
      throw userCount;
    }
    successResponse(res, { message: "User Count Fetched Successfully", data: { userCount } });
  } catch (error: any) {
    throw new Error(error);
  }
});
