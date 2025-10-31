import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { Commission, ICommission } from "../models/commission.model";
import { Admin } from "../models/admin.model";
import { ObjectId } from "mongoose";

export class CommissionService extends Repository<ICommission> {
  constructor() {
    super(Commission, []);
  }

  async bulkCreate(data: {}[] = []) {
    return await Commission.insertMany(data);
  }

  async listAllCommissions(where: any) {
    try {
      const {
        like,
        operator_id,
        provider_id,
        category_id,
        admin_id,
        _id,
        page = 1,
        sortBy,
        sortOrder = "desc",
        limit,
      } = where;

      const match: any = {};

      if (!!operator_id) match.operator_id = operator_id as ObjectId;
      if (!!provider_id) match.provider_id = provider_id as ObjectId;
      if (!!category_id) match.category_id = category_id as ObjectId;
      if (!!admin_id) match.admin_id = admin_id as ObjectId;
      if (!!_id) match._id = _id as ObjectId;

      const commission: ICommission[] = await Commission.aggregate([
        { $match: match },
        {
          $lookup: {
            from: "operators",
            localField: "operator_id",
            foreignField: "_id",
            as: "operator",
          },
        },
        { $unwind: { path: "$operator", preserveNullAndEmptyArrays: true } },

        {
          $lookup: {
            from: "providers",
            localField: "provider_id",
            foreignField: "_id",
            as: "provider",
          },
        },
        { $unwind: { path: "$provider", preserveNullAndEmptyArrays: true } },

        {
          $lookup: {
            from: "categories",
            localField: "category_id",
            foreignField: "_id",
            as: "category",
          },
        },
        { $unwind: { path: "$category", preserveNullAndEmptyArrays: true } },

        ...(like
          ? [
              {
                $match: {
                  $or: [
                    { "operator.operator": { $regex: like, $options: "i" } },
                    { "provider.name": { $regex: like, $options: "i" } },
                    { "category.name": { $regex: like, $options: "i" } },
                  ],
                },
              },
            ]
          : []),
        { $limit: Number(limit ?? 10) },
        { $sort: { [sortBy ?? "_id"]: sortOrder == "desc" ? -1 : 1 } },
        { $skip: Number(page - 1) * Number(limit ?? 1) },
        {
          $project: {
            _id: 1,
            admin_commission: 1,
            super_admin_commission: 1,
            total_commission: 1,
            commission_type: 1,
            operator_id: 1,
            operator: "$operator.operator",
            provider_id: 1,
            provider: "$provider.name",
            category_id: 1,
            category: "$category.name",
            admin_id: 1,
          },
        },
      ]);

      const data = [];
      for (const item of commission) {
        const currentAdmin: any = await Admin.findById(item.admin_id as ObjectId);
        data.push({ ...item, admin: currentAdmin?.name ?? null });
      }
      return { data, count: data.length, error: null, status: 200 };
    } catch (error: any) {
      return { data: [], count: 0, error, status: 400 };
    }
  }
}
