import { Document, Model, PipelineStage } from "mongoose";
import { HttpError } from "../middlewares/error.middleware";
import errorMessage from "../lang/error.message";
import { Error } from "mongoose";
import { z } from "zod";

export class Repository<T extends Document> {
  private model: Model<T>;
  private populates: Array<string> | Array<object | string>;
  private schema: z.ZodTypeAny | undefined;
  constructor(
    model: Model<T>,
    populates: Array<string> | Array<object | string> = [],
    schema: z.ZodTypeAny | undefined = z.any()
  ) {
    this.model = model;
    this.populates = populates;
    if (z.any() !== schema) this.schema = schema;
  }
  async list(
    where: {
      page?: number;
      limit?: number;
      sort?: string;
      fields?: string;
      [key: string]: any;
    } = {},
    pipelineData:
      | { pipeline: Array<PipelineStage>; matches: any }
      | undefined = undefined
  ): Promise<{
    data?: Array<object>;
    count?: number;
    error?: string;
    status?: number;
  }> {
    try {
      const page: number = where?.page || 1;
      const limit: number = where?.limit || 10;
      const fields: string = where?.fields?.split(",").join(" ") || "-__v";
      const sort: string = where?.sort?.split(",").join(" ") || "-createdAt";
      const excludedParams: Array<string> = [
        "page",
        "limit",
        "fields",
        "sort",
        "like",
      ];
      let data, count;

      const skip = (page - 1) * limit;
      if (pipelineData) {
        const { pipeline, matches } = pipelineData;
        const sortObj: any = {};
        const projectObj: any = {};
        sort.split(" ").forEach((item) => {
          sortObj[item.substring(1)] = item[0] === "-" ? -1 : 1;
        });
        fields.split(" ").forEach((item) => {
          const matchKey = matches?.[item.substring(1)] || item.substring(1);
          projectObj[matchKey] = item[0] === "-" ? 0 : 1;
        });

        Object.keys(where).forEach((item) => {
          if (excludedParams.includes(item)) {
            delete (where as any)[item];
          } else if (
            typeof where[item] === "string" &&
            where[item].split(",").length > 1
          ) {
            // If matches is defined for this item, use it; otherwise, default to item itself
            const matchKey = matches?.[item] || item;
            where[matchKey] = { $in: where[item].split(",") };
            if (matches?.[item]) {
              delete where[item];
            }
          } else {
            const matchKey = matches?.[item] || item;
            where[matchKey] = where[item];
            if (matches?.[item]) {
              delete where[item];
            }
          }
        });
        pipeline.push(
          { $match: where },
          { $skip: skip },
          { $limit: limit },
          {
            $sort: sortObj,
          },
          {
            $project: projectObj,
          }
        );
        data = await this.model.aggregate(pipeline);
        const countPipeline = [...pipeline, { $count: "total" }];
        const countResult = await this.model.aggregate(countPipeline);
        count = countResult.length > 0 ? countResult[0].total : 0;
      } else {
        Object.keys(where).forEach((item) => {
          if (excludedParams.includes(item)) {
            delete (where as any)[item];
          } else if (
            typeof where[item] === "string" &&
            where[item].split(",").length > 1
          ) {
            where[item] = { $in: where[item].split(",") };
          }
        });
        let instance: any = this.model.find(where);
        count = await this.model.countDocuments(where);
        instance = instance.skip(skip).limit(limit).sort(sort).select(fields);

        this.populates.forEach((item) => {
          instance.populate(item);
        });
        data = await instance;
      }
      if (data.length <= 0) {
        if (count < skip) {
          return { error: errorMessage?.PAGE_EXCEEDED, status: 429 };
        }
        return { error: errorMessage?.NODATA, status: 404 };
      }

      return { data, count };
    } catch (error: any) {
      return { error };
    }
  }

  async get(
    where: { [key: string]: any; fields?: string } = {}
  ): Promise<T | null | Error> {
    try {
      const fields: string = where?.fields?.split(",").join(" ") || "-__v";
      delete where["fields"];
      let instance = this.model.findOne(where).select(fields);
      this.populates.forEach((item: any) => {
        instance.populate(item);
      });
      const data = await instance;
      return data;
    } catch (error: any) {
      return new Error(error);
    }
  }

  async create(body: any): Promise<T | Error> {
    try {
      if (this.schema) {
        const parsed = this.schema.safeParse(body);
        if (!parsed.success) {
          return new HttpError(parsed.error.errors[0].message, 400);
        }
        const data = new this.model(body);
        return await data.save();
      } else {
        const data = new this.model(body);
        return await data.save();
      }
    } catch (error: any) {
      return error;
    }
  }

  async update(id: string, body: Partial<T>): Promise<T | null | Error> {
    try {
      // if (this.schema) {
      // const parsed = this.schema.safeParse(body);
      // if (!parsed.success) {
      //   return new HttpError(parsed.error.errors[0].message, 400);
      // }
      //   return await this.model.findByIdAndUpdate(id, parsed.data, {
      //     new: true,
      //   });
      // } else {
      return await this.model.findByIdAndUpdate(id, body, { new: true });
      // }
    } catch (error: any) {
      return new Error(error);
    }
  }

  async delete(_id: string): Promise<T | null> {
    return await this.model.findByIdAndDelete(_id);
  }
}
