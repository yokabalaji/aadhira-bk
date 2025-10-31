import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { ICategory, Categories } from "../models/category.model";
import { ObjectId } from "mongoose";
import { Operators } from "../models/operator.model";

export class CategoryService extends Repository<ICategory> {
  constructor() {
    super(Categories, []);
  }

  async getOp(operator: string, category_id: any, provider?: any): Promise<ICategory | null> {
    if (!operator || !category_id) {
      throw new Error("Both operator and category_id are required");
    }

    const query: Record<string, any> = {
      operator: { $regex: new RegExp(operator), $options: "i" },
      category_id: category_id as ObjectId,
    };

    if (provider) {
      query.provider = provider as ObjectId;
    }

    const response: any = await Operators.findOne(query).lean();
    return response;
  }
}
