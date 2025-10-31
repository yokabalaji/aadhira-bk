import expressAsyncHandler from "express-async-handler";
import { Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { JobRepository } from "../repositories/job.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";

export const listJob = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { minIncome, maxIncome, page, limit, experience, ...rest } = req.query;

    const where: any = { ...(rest || {}) };

    const minIncomeNum = minIncome ? Number(minIncome) : undefined;
    const maxIncomeNum = maxIncome ? Number(maxIncome) : undefined;

    if (minIncomeNum !== undefined && maxIncomeNum !== undefined && maxIncomeNum < minIncomeNum) {
      throw new Error("The maxIncome must be greater than or equal to the minIncome.");
    }

    if (minIncomeNum !== undefined || maxIncomeNum !== undefined) {
      where.anual_income = {};

      if (minIncomeNum !== undefined && maxIncomeNum !== undefined) {
        where.anual_income = { $gte: minIncomeNum, $lte: maxIncomeNum };
      } else if (minIncomeNum !== undefined) {
        where.anual_income = { $gte: minIncomeNum };
      } else if (maxIncomeNum !== undefined) {
        where.anual_income = { $lte: maxIncomeNum };
      }
    }

    if (experience) {
      switch (experience) {
        case "0-1":
          where.experience = "0-1";
          break;
        case "1-3":
          where.experience = "1-3";
          break;
        case "3-5":
          where.experience = "3-5";
          break;
        case "5+":
          where.experience = "5+";
          break;
        case "All":
          break;
        default:
          throw new Error("Invalid experience filter");
      }
    }

    if (where.state) where.state = where.state.toString();
    if (where.district) where.district = where.district.toString();
    if (where.job_type) where.job_type = where.job_type.toString();
    if (where.qualification) where.qualification = where.qualification.toString();

    if (where.like) {
      where["$or"] = [
        { company: { $regex: where.like, $options: "i" } },
        { state: { $regex: where.like, $options: "i" } },
        { district: { $regex: where.like, $options: "i" } },
        { title: { $regex: where.like, $options: "i" } },
      ];
    }

    const pageNumber = parseInt(page as string, 10) || 1;
    const limitNumber = parseInt(limit as string, 10) || 10;
    where.page = pageNumber;
    where.limit = limitNumber;

    const { data, count, error, status } = await new JobRepository().list(where);

    if (error) {
      return successResponse(res, { message: "Success", data: [], count: 0 });
    }
    return successResponse(res, { message: "Success", data, count });
  } catch (error: any) {
    console.error(error);
    throw error;
  }
});

export const getJob = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id;
    const job = await new JobRepository().get({ _id: id });
    successResponse(res, { message: "Success", data: job });
  } catch (error: any) {
    throw new Error("internal server error");
  }
});

export const getJobsByUserId = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.user.id;
    const job = await new JobRepository().findAll({ posted_by: id });
    successResponse(res, { message: "Success", data: job });
  } catch (error: any) {
    throw new Error("internal server error");
  }
});

export const createJob = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const { posted_by, isActive, ...rest } = req.body;    
    const jobData = { ...rest, posted_by: userId, isActive: true };
    const jobs = await new JobRepository().create(jobData);
    if (jobs instanceof Error) {
      throw new HttpError("validation failed", 400);
    }
    successResponse(res, { message: "Job created successfully", data: jobs });
  } catch (error) {
    throw error;
  }
});

export const updateJob = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const deleteJob = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const _id = req.params.id;

  await new JobRepository().delete(_id);

  successResponse(res, { message: "deleted job Successfully" });
});
