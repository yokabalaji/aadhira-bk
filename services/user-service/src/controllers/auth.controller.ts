import { Request, Response } from "express";
import expressAsyncHandler from "express-async-handler";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import {
  checkEmailregex,
  checkMobileregex,
  checkUserRegisterRegex,
} from "../utils/regex";
import { UserRepository } from "../repository/user.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import errorMessage from "../lang/error.message";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { generateOtp } from "../utils/utils";
import successMessage from "../lang/success.message";
import jwtConfig from "@aathiraa/common/dist/utils/jwt.config";
import bcrypt from "bcrypt";
import { IUser, User } from "../models/user.model";
import { UserNotificationSettings } from "./user.notification.controller";
import { sendOtpEmail } from "../utils/mailer";

export const userLogin = expressAsyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    const { mobile, email } = req.body;
    try {
      if (mobile) {
        checkUserRegisterRegex(mobile);
      }
      if (email) {
        checkUserRegisterRegex(email);
      }
      const user = await new UserRepository().get({
        $or: [{ mobile }, { email }],
      });
      if (user instanceof Error) {
        throw new HttpError(user as any);
      }
      if (!user) {
        throw new HttpError(errorMessage.NO_USER, 404);
      }
      const otp = await generateOtp({ email, mobile });
      successResponse(res, {
        message: successMessage.OTP_SUCCESS,
        token: jwtConfig({ id: user.id, otp }, "10m"),
      });
    } catch (error: any) {
      throw new Error(error);
    }
  }
);

export const userLoginWithPassword = expressAsyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { mobile, email, password } = req.body;
      if (mobile) {
        checkMobileregex(mobile);
      }
      if (email) {
        checkEmailregex(email);
      }
      const user = await new UserRepository().get({
        $or: [{ mobile }, { email }],
      });
      if (!user) {
      throw new HttpError(errorMessage.NOT_FOUND);
      }
      if (user instanceof Error) {
        throw new HttpError(user as any);
      }
      if (await bcrypt.compare(password, user?.password ?? "")) {
        const token = jwtConfig({
          id: user?._id,
          type: "user",
        });

        successResponse(res, {
          message: successMessage.LOGIN_SUCCESS,
          token: token,
          data: user
        });

      } else {
        throw new HttpError("Password Mismatch", 401);
      }
    } catch (error: any) {
      throw new Error(error);
    }
  }
);

export const userOtpVerify = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { id, otp: userdata } = req.user;
      const { otp } = req.body;
      if (userdata === otp) {
        const data = await new UserRepository().get({
          _id: id,
          fields: "-__v,-password",
        });
        if (data instanceof Error) {
          throw new HttpError(data as any);
        }
        const token = jwtConfig({
          id,
          type: "user",
        });

        successResponse(res, {
          message: successMessage?.LOGIN_SUCCESS,
          data,
          token,
        });
      } else {
        throw new HttpError(errorMessage.INVALID_OTP, 401);
      }
    } catch (error: any) {
      throw new Error(error);
    }
  }
);

export const userRegister = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { mobile, email } = req.body;
      if (email) {
        checkEmailregex(email);
      }
      if (mobile) {
        checkMobileregex(mobile);
      }
      const emailExists = await new UserRepository().get({ email });
      const mobileExists = await new UserRepository().get({ mobile });
      if (!!emailExists) {
        throw new HttpError(errorMessage.EMAIL_EXIST);
      } else if (!!mobileExists) {
        throw new HttpError(errorMessage.MOBILE_EXIST);
      } else {
        const response: any = await new UserRepository().create(req.body);
        if (response instanceof Error) {
          throw new HttpError(response as any);
        }

        const userNotficationSettings: any = await UserNotificationSettings(response._id);
        if (userNotficationSettings instanceof Error) {
          throw new HttpError(userNotficationSettings as any);
        }

        if (response) {
          if (response instanceof Error) {
            throw response;
          }
          const token = jwtConfig({
            id: response._id,
            type: "user",
          });
          const { _id, ...data }:any = response;
          const {__v,expires_at,otp,password,...user}= data?._doc;
          
          successResponse(
            res,
            {
              message: successMessage.USER_CREATED,
              token,
              data:user
            },
            201
          );
        } else {
          throw new HttpError(errorMessage.UNABLE_TO_CREATE);
        }
      }
    } catch (error: any) {
      throw new Error(error);
    }
  }
);

export const userDelete = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const _id = req.user.id;
    try {
      await new UserRepository().update(_id, { status: "deleted" });
      successResponse(res, { message: successMessage.USER_DELETED }, 201);
    } catch (error: any) {
      throw new Error(error);
    }
  }
);

export const forgotPassword = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { email } = req.body;
    const emailExists = await new UserRepository().get({ email });
    
    if (emailExists instanceof Error) {
      throw emailExists;
    }
    if (emailExists) {
      const otpCode = Math.floor(1000 + Math.random() * 9000).toString();
      const expiresAt = new Date(Date.now() + 1 * 60 * 1000);
      emailExists.otp = otpCode;
      emailExists.expires_at = expiresAt;
      await emailExists.save();
      await sendOtpEmail(emailExists.email, otpCode);
      successResponse(res, {
        message: "Reset Password Otp send Your Email",
      });
    } else {
      throw new HttpError(errorMessage.EMAIL_NOT_FOUND, 404);
    }
  });

export const resetPassword = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const googleLogin = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    const { email, name, profile } = req.body;
    const userExists = await new UserRepository().get({ email });
    if (userExists instanceof Error) {
      throw userExists;
    }
    if (userExists) {
      const token = jwtConfig({
        id: userExists?._id,
        type: "user",
      });
      
      res.status(200).send({
        success: true,
        message: successMessage.LOGIN_SUCCESS,
        token: token,
        data: userExists,
      });
    } else {
      const response = await User.create({
        ...req.body,
      });
      if (response instanceof Error) {
        throw response;
      }

      successResponse(res, {
        message: successMessage.USER_CREATED,
        data: response,
      });
    }
  }
);

export const forgotOtpVerify = expressAsyncHandler(
  async (req: Request, res: Response): Promise<void> => {
    try {
      const { email, otp } = req.body;
      const checkEmail = await new UserRepository().get({ email });

      if (checkEmail && !(checkEmail instanceof Error)) {
        if (checkEmail.otp === otp) {
          if (checkEmail.expires_at && checkEmail.expires_at.getTime() >= Date.now()) {
            await new UserRepository().update(checkEmail.id,{...checkEmail,otp:undefined,expires_at:undefined});
            return successResponse(res, {
              message: "Otp verified successfully",
            });
          } else {
            throw new HttpError(errorMessage.OTP_EXPIRY, 400);
          }
        } else {
          throw new HttpError(errorMessage.INVALID_OTP, 401);
        }
      }

      throw new HttpError(errorMessage.EMAIL_NOT_FOUND, 404);
    } catch (error: any) {
      throw new Error(error.message || "Something went wrong");
    }
  }
);

export const updatePassword = expressAsyncHandler(async (req: Request, res: Response) => {
  try {
    const { email, newPassword, confirmPassword } = req.body;
    
    const user: any = await new UserRepository().get({ email });
    
    if (!user) {
      throw new HttpError(errorMessage.INVALID_EMAIL);
    }
    if (newPassword===confirmPassword) {
      const saltRounds = await bcrypt.genSalt(10);
      const password = await bcrypt.hash(newPassword, saltRounds);
      const response = await new UserRepository().update(user._id, { password });
      
      if (!!response) {
        successResponse(res, { message: "Password updated successfully" });
      }
    } else {
      
      throw new HttpError(errorMessage.PASSWORD_INCORRECT);
    }
  } catch (error: any) {    
    throw new Error(error);
  }
});