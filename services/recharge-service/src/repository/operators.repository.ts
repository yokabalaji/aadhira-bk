import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IOperator, Operators } from "../models/operator.model";
import { IRecharge, Recharge } from "../models/recharge-history.model";
import { IProvider, Providers } from "../models/provider.model";
import { ObjectId, Schema, Types } from "mongoose";
import { IUserCommision, UserCommisionHistory } from "../models/user-commission-history.model";

export class OperatorService extends Repository<IOperator> {
  constructor() {
    super(Operators, []);
  }
  async bulkCreate(data: any = []) {
    return await Operators.insertMany(data);
  }

  async updateOne(data: any) {
    try {
      const updateOperator = await Operators.updateOne(
        { operator: data?.operator, provider: data?.provider, category_id: data?.category_id },
        { $set: { status: "active" } }
      );
      return updateOperator;
    } catch (error) {
      throw error;
    }
  }
}

export class RechargeService extends Repository<IRecharge> {
  constructor() {
    super(Recharge, []);
  }

  async getCommissionUser(data: { op_code: string; provider: ObjectId; operator_id: ObjectId }) {
    try {
      const { op_code, provider, operator_id } = data;

      const pipeline = [
        {
          $match: {
            provider: provider,
            op_code: op_code,
          },
        },
        {
          $lookup: {
            from: "commissions",
            let: {
              providerId: provider,
              operatorId: operator_id,
            },
            pipeline: [
              {
                $match: {
                  $expr: {
                    $and: [{ $eq: ["$provider_id", "$$providerId"] }, { $eq: ["$operator_id", "$$operatorId"] }],
                  },
                },
              },
            ],
            as: "commissionData",
          },
        },
        { $unwind: { path: "$commissionData", preserveNullAndEmptyArrays: false } },
        {
          $group: {
            _id: null,
            admin_commission: { $first: "$commissionData.admin_commission" },
            super_admin_commission: { $first: "$commissionData.super_admin_commission" },
            total_commission: { $first: "$commissionData.total_commission" },
            category_id: { $first: "$commissionData.category_id" },
            commission_type: { $first: "$commissionData.commission_type" },
          },
        },
      ];

      const commission = await Recharge.aggregate(pipeline);
      return commission[0] || null;
    } catch (error: any) {
      throw new Error(error.message || "Something went wrong");
    }
  }
}

export class ProviderService extends Repository<IProvider> {
  constructor() {
    super(Providers, []);
  }
}
export interface ICommissionData {
  recharge_id: Schema.Types.ObjectId;
  category_id?: Schema.Types.ObjectId;
  commission_amount: string;
  amount: string;
}

export interface IGetOptions {
  recharge_id?: Schema.Types.ObjectId;
  category_id?: Schema.Types.ObjectId;
}

export class UserCommisionHistoryService extends Repository<IUserCommision> {
  constructor() {
    super(UserCommisionHistory, []);
  }

  async createUserCommision(data: ICommissionData) {
    try {
      const { recharge_id, category_id, amount, commission_amount } = data;

      const newRecord = new UserCommisionHistory({
        recharge_id,
        category_id: category_id,
        commission_amount,
        amount,
      });

      const saved = await newRecord.save();
      return saved;
    } catch (error: any) {
      throw new Error(error.message || "Failed to create user commission");
    }
  }

  async getData(options: IGetOptions = {}) {
    try {
      const { recharge_id, category_id } = options;
      const query: any = {};

      if (recharge_id) query.recharge_id = recharge_id;
      if (category_id) query.category_id = category_id;

      const records = await UserCommisionHistory.find(query).lean();

      const filteredRecords = records.map(({ __v, ...rest }) => rest);

      return filteredRecords;
    } catch (error: any) {
      throw new Error(error.message || "Failed to fetch user commissions");
    }
  }

  async getCommissionByUserId(userId: any) {
    try {
      const pipeline = [
        {
          $lookup: {
            from: "recharge_entries",
            localField: "recharge_id",
            foreignField: "_id",
            as: "rechargeData",
          },
        },
        {
          $lookup: {
            from: "categories",
            localField: "category_id",
            foreignField: "_id",
            as: "categoriesData",
          },
        },
        {
          $unwind: {
            path: "$rechargeData",
            preserveNullAndEmptyArrays: false,
          },
        },
        {
          $unwind: {
            path: "$categoriesData",
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $match: {
            "rechargeData.user_id": new Types.ObjectId(userId),
          },
        },
        {
          $project: {
            recharge_id: 1,
            category_id: 1,
            category_name: "$categoriesData.name",
            total_amount: "$rechargeData.amount",
            commission_amount: 1,
            amount: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
      ];

      const records = await UserCommisionHistory.aggregate(pipeline);
      return records;
    } catch (error: any) {
      throw new Error(error.message || "Failed to fetch commissions by userId");
    }
  }
}
