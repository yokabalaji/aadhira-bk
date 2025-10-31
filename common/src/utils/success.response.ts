import { Response } from "express";

export const successResponse = (
  res: Response,
  {
    message,
    data,
    count,
    token,
  }: {
    message: string;
    data?: any;
    count?: number;
    token?: string;
  },
  statusCode: number = 200
): void => {
  res.status(statusCode).json({
    success: true,
    message,
    token,
    data,
    count,
  });
};

export interface ISuccessResponse {
  status?: boolean;
  message?: string;
  data?: any;
  count?: number;
  token?: string;
}
