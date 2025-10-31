import errorMessage from "../lang/error.message";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
export const checkMobileregex = (mobile: string): boolean | void => {
  const mobileRegex = /^[0-9]{10}$/;
  if (!mobileRegex.test(mobile)) {
    throw new HttpError(errorMessage.INVALID_MOBILE, 400);
  }
  return true;
};

export const checkUserRegisterRegex = (input: string): boolean | void => {
  const mobileRegex = /^[0-9]{10}$/;
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (mobileRegex.test(input) || emailRegex.test(input)) {
    return true;
  } else {
    throw new HttpError(errorMessage.INVALID_INPUT, 400);
  }
};

export const checkEmailregex = (email: string): boolean | void => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    throw new HttpError(errorMessage.INVALID_EMAIL, 400);
  }
  return true;
};
export const checkPasswordregex = (password: string): boolean | void => {
  const passwordRegex =
    /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

  if (!passwordRegex.test(password)) {
    throw new HttpError(errorMessage.INVALID_PASSWORD, 400);
  }
  return true;
};
