import expressAsyncHandler from "express-async-handler";
import { Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { PropertyRepository } from "../repository/property.repository";
import errorMessage from "../lang/error.message";
import successMessage from "../lang/success.message";
import sharp from "sharp";
import fileUpload from "../helpers/file.upload";
import ImageStorage from "../storage/image.storage";

export const listProperty = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const filters = req.query;

    const { bedrooms, bathrooms, parking, minPrice, maxPrice, ...rest } = filters;
    let where: any = { ...rest };

    const minPriceNum = minPrice ? Number(minPrice) : undefined;
    const maxPriceNum = maxPrice ? Number(maxPrice) : undefined;

    if (minPriceNum !== undefined && maxPriceNum !== undefined && maxPriceNum < minPriceNum) {
      throw new HttpError("The maxPrice must be greater than or equal to the minPrice.", 400);
    }

    if (minPrice || maxPrice) {
      where.price = {};
      if (minPrice) where.price.$gte = Number(minPrice);
      if (maxPrice) where.price.$lte = Number(maxPrice);
    }

    const featureFilters: any[] = [];

    if (bedrooms) {
      const value = isNaN(Number(bedrooms)) ? bedrooms : Number(bedrooms);
      featureFilters.push({
        $elemMatch: {
          title: "bedrooms",
          value: value,
        },
      });
    }

    if (bathrooms) {
      const value = isNaN(Number(bathrooms)) ? bathrooms : Number(bathrooms);
      featureFilters.push({
        $elemMatch: {
          title: "bathrooms",
          value: value,
        },
      });
    }

    if (parking) {
      featureFilters.push({
        $elemMatch: {
          title: "parking",
          value: parking,
        },
      });
    }

    if (featureFilters.length > 0) {
      where.features = { $all: featureFilters };
    }

    const { data, count, error, status } = await new PropertyRepository().list(where);

    if (error === "No Data found for this request") {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data: [], count: 0 });
    } else {
      if (error) {
        throw new HttpError(error, status);
      }
      successResponse(res, {
        message: successMessage.DATA_SUCCESS,
        data,
        count,
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const getProperty = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const data = await new PropertyRepository().get({ _id: req.params.id });
    if (data) {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createProperty = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const propertyCreate = await new PropertyRepository().create({
      ...req.body,
    });

    if (propertyCreate instanceof Error) {
      throw new HttpError(propertyCreate as any);
    }

    successResponse(res, {
      message: successMessage.PROPERTY_CREATE,
    });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const updateProperty = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new PropertyRepository().get({ _id: id });
    if (data) {
      await new PropertyRepository().update(id, req.body);
      successResponse(res, { message: successMessage.PROPERTY_UPDATE });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const deleteProperty = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new PropertyRepository().get({ _id: id });
    if (data) {
      await new PropertyRepository().delete(id);
      successResponse(res, { message: successMessage.PROPERTY_DELETE });
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const listMyProperties = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.user || !req.user.id) {
      throw new HttpError(errorMessage.UNAUTHORIZED, 401);
    }

    const where: any = { user_id: req.user.id };
    where.user_id = req.user.id;

    const { data, count, error, status } = await new PropertyRepository().list(where);

    if (error === "No Data found for this request") {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data: [], count: 0 });
    } else {
      if (error) {
        throw new HttpError(error, status);
      }

      successResponse(res, {
        message: successMessage.DATA_SUCCESS,
        data,
        count,
      });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const uploadPropertyImages = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    if (!req.files || !Array.isArray(req.files)) {
      throw new HttpError("No files uploaded", 400);
    }

    const uploadedImages: any[] = [];

    for (const file of req.files) {
      try {
        const buffer = await sharp(file.buffer).webp().toBuffer();
        const imageUrl = await fileUpload(new ImageStorage(buffer, "Properties"));
        uploadedImages.push({
          image_url: imageUrl,
        });
      } catch (err) {
        console.error("Error processing file:", file.originalname, err);
        throw new HttpError(`Failed to process image ${file.originalname}`, 500);
      }
    }
    successResponse(res, {
      message: "Images uploaded successfully",
      data: uploadedImages,
    });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const propertyCount = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, type } = req.user;
    let propertyCount: any;
    let leaseProperty: any;
    let rentProperty: any;
    let approvedProperty:any;
    if (type === "super_admin") {
      propertyCount = await new PropertyRepository().propertyCount();
      leaseProperty = await new PropertyRepository().leaseProperty(undefined);
      rentProperty = await new PropertyRepository().rentProperty(undefined);
      approvedProperty=await new PropertyRepository().approvedProperty(undefined);
    } else if (type === "admin") {
      propertyCount = await new PropertyRepository().adminPropertyCount(id);
      leaseProperty = await new PropertyRepository().leaseProperty(id);
      rentProperty = await new PropertyRepository().rentProperty(id);
      approvedProperty=await new PropertyRepository().approvedProperty(id);


    }
    if (propertyCount instanceof Error) {
      throw new HttpError("unable to count property", 400);
    }
    successResponse(res, {
      message: "Property Count Fetched Successfully",
      data: { propertyCount, rentProperty, leaseProperty,approvedProperty },
    });
  } catch (error: any) {
    throw new Error(error);
  }
});
