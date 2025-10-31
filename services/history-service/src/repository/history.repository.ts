import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IHistory, History } from "../models/history.model";
import mongoose, { ObjectId, Types } from "mongoose";

export class HistoryService extends Repository<IHistory> {
  constructor() {
    super(History, []);
  }

  async createHistory(data: any) {
    try {
      const history = await History.create(data);
      return history;
    } catch (error: any) {
      console.error("Error creating history record:", error.message);
      if (error.code === 11000) {
        throw new Error("Transaction ID already exists");
      }
      throw new Error("Failed to create history record");
    }
  }

  async updateHistory(data: any) {
    const { txnid, dispute_status }: { txnid: string; dispute_status: string } = data;
    try {
      if (!txnid) {
        throw new Error("txnid is required");
      }
      const history = await History.findOneAndUpdate({ txnid }, { dispute_status }).select("-__v").lean();
      return history;
    } catch (error) {
      throw new Error("Failed to create history record");
    }
  }

  async getOneDayData(user_id: any) {
    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date();
    endOfDay.setHours(23, 59, 59, 999);
    const result = await History.aggregate([
      {
        $match: {
          user_id: new Types.ObjectId(user_id),
          createdAt: { $gte: startOfDay, $lte: endOfDay },
        },
      },
      {
        $group: {
          _id: null,
          totalActualAmount: { $sum: { $ifNull: ["$actual_amount", 0] } },
          totalPayAmount: { $sum: { $ifNull: ["$pay_amount", 0] } },
        },
      },
    ]);
    return result;
  }

  async totalPayAmount(user_id: any) {
    const data = History.aggregate([
      {
        $match: {
          user_id: new Types.ObjectId(user_id),
          dispute_status: "closed",
        },
      },
      {
        $group: {
          _id: null,
          totalPayAmount: { $sum: "$pay_amount" },
        },
      },
    ]);
    return data;
  }

  async getAdminData(admin_id: any) {
    const result = await History.aggregate([
      {
        $match: {
          admin_id: new Types.ObjectId(admin_id),
        },
      },
      {
        $group: {
          _id: null,
          totalActualAmount: { $sum: { $ifNull: ["$actual_amount", 0] } },
          totalPayAmount: { $sum: { $ifNull: ["$pay_amount", 0] } },
        },
      },
    ]);
    return result;
  }

  async getSuperAdminData() {
    const result = await History.aggregate([
      {
        $group: {
          _id: null,
          totalActualAmount: { $sum: { $ifNull: ["$actual_amount", 0] } },
          totalPayAmount: { $sum: { $ifNull: ["$pay_amount", 0] } },
        },
      },
    ]);
    return result;
  }

  async findAll(filter: any) {
    return await History.find(filter);
  }

  async distinictUserId() {
    return await History.distinct("user_id");
  }

  async topTenUsersTransactionData() {
    const historyData = await History.aggregate([
      {
        $group: {
          _id: "$user_id",
          total_actual_amount: { $sum: "$actual_amount" },
          total_transactions: { $sum: 1 },
        },
      },
      { $sort: { total_actual_amount: -1 } },
      { $limit: 10 },
    ]);

    return historyData;
  }

  async topTenUsersUnderDistributorTransactionData(adminId: any) {
    const historyData = await History.aggregate([
      {
        $match: { admin_id: new mongoose.Types.ObjectId(adminId) },
      },
      {
        $group: {
          _id: {
            admin_id: "$admin_id",
            user_id: "$user_id",
          },
          total_actual_amount: { $sum: "$actual_amount" },
          total_transactions: { $sum: 1 },
        },
      },
      {
        $sort: { total_actual_amount: -1 },
      },
      {
        $group: {
          _id: "$_id.admin_id",
          topUsers: {
            $push: {
              user_id: "$_id.user_id",
              total_actual_amount: "$total_actual_amount",
              total_transactions: "$total_transactions",
            },
          },
        },
      },
      {
        $project: {
          _id: 1,
          topUsers: { $slice: ["$topUsers", 10] }, // Limit top 10 users
        },
      },
    ]);

    return historyData;
  }
}
