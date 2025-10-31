import expressAsyncHandler from "express-async-handler";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { IHistory } from "../models/history.model";
import mongoose, { Types } from "mongoose";
import { HistoryService } from "../repository/history.repository";
import useApi from "@aathiraa/common/dist/utils/CommunicationManager";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { startOfDay, endOfDay, subDays } from "date-fns";
import { FilterQuery } from "mongoose";
import successMessage from "../lang/success.message";
import moment from "moment-timezone";

const { BASE_URL, USER_PORT } = process.env;
const userBaseURL = `${BASE_URL}${USER_PORT}`;

export const listHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    date_range,
    custom_from,
    custom_to,
    maxPrice,
    minPrice,
    page,
    limit,
    recharge_type,
    like,
    not_closed,
    not_equal,
    ...rest
  } = req.query;

  let where: any = { ...rest };
  const userType = req.user.type;
  if (userType.toLowerCase() == "user") {
    where.user_id = req.user.id;
  } else if (userType.toLowerCase() == "admin") {
    where.admin_id = req.user.id;
    if (not_closed) {
      where.dispute_status = { $ne: "closed" };
    }
  } else if (userType.toLowerCase() == "super_admin") {
    if (not_closed) {
      where.dispute_status = { $ne: "closed" };
    }
  }

  if (not_equal) {
    where.commission_amount = { $ne: 0 };
    where.dispute_status = "closed";
  }

  if (recharge_type) {
    if (recharge_type === "Mobile") where.recharge_type = "Mobile";
    else if (recharge_type === "Live Tv") where.recharge_type = "Live Tv";
    else if (recharge_type === "Postpaid") where.recharge_type = "Postpaid";
    else if (recharge_type === "Insurance") where.recharge_type = "Insurance";
    else if (recharge_type === "Electricity") where.recharge_type = "Electricity";
    else if (recharge_type === "Fastag") where.recharge_type = "Fastag";
    else if (recharge_type === "DTH") where.recharge_type = "DTH";
  }

  switch (date_range) {
    case "today":
      where.createdAt = {
        $gte: startOfDay(new Date()),
        $lte: endOfDay(new Date()),
      };
      break;

    case "last_7_days":
      where.createdAt = {
        $gte: subDays(new Date(), 7),
        $lte: new Date(),
      };
      break;

    case "last_30_days":
      where.createdAt = {
        $gte: subDays(new Date(), 30),
        $lte: new Date(),
      };
      break;

    case "custom_range":
      if (custom_from && custom_to) {
        const fromDate = new Date(custom_from as string);
        fromDate.setUTCHours(0, 0, 0, 0);

        const toDate = new Date(custom_to as string);
        toDate.setUTCHours(23, 59, 59, 999);
        where.createdAt = {
          $gte: fromDate,
          $lte: toDate,
        };
      }
      break;
  }

  if (like) {
    where.$or = [
      { recharge_type: { $regex: like, $options: "i" } },
      { operator_name: { $regex: like, $options: "i" } },
      { recharge_number: { $regex: like, $options: "i" } },
      { service_name: { $regex: like, $options: "i" } },
      { operator_name: { $regex: like, $options: "i" } },
      { txnid: { $regex: like, $options: "i" } },
      {
        $expr: {
          $regexMatch: {
            input: { $toString: "$pay_amount" },
            regex: like,
            options: "i",
          },
        },
      },
      {
        $expr: {
          $regexMatch: {
            input: { $toString: "$commission_amount" },
            regex: like,
            options: "i",
          },
        },
      },
    ];
  }
  const minPriceNum = minPrice ? Number(minPrice) : undefined;
  const maxPriceNum = maxPrice ? Number(maxPrice) : undefined;

  if (minPriceNum !== undefined && maxPriceNum !== undefined && maxPriceNum < minPriceNum) {
    throw new HttpError("The maxPrice must be greater than or equal to the minPrice.", 400);
  }

  if (minPriceNum !== undefined || maxPriceNum !== undefined) {
    where.pay_amount = {};
    if (minPriceNum !== undefined) where.pay_amount.$gte = minPriceNum;
    if (maxPriceNum !== undefined) where.pay_amount.$lte = maxPriceNum;
  }

  const pageNum = page ? parseInt(page as string, 10) : 1;
  const limitNum = limit ? parseInt(limit as string, 10) : 10;
  where.page = pageNum;
  where.limit = limitNum;
  const history = await new HistoryService().list({ ...where });
  const userDetails = await Promise.all(
    (history?.data ?? []).map(async (data: any) => {
      const user = await useApi(req, "userFetch", {
        baseURL: userBaseURL,
        urlParam: data.user_id,
      });

      const filteredUser = user?.data
        ? {
            _id: user.data._id,
            name: user.data.name,
            email: user.data.email,
            mobile: user.data.mobile,
          }
        : null;

      return { ...(data._doc || data), user: filteredUser };
    })
  );

  successResponse(res, { message: "Success", data: userDetails ?? [], count: history.count ?? 0 });
});

export const getHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const _id = req.params.id;
  const getHistory = await new HistoryService().get({ _id });
  successResponse(res, { message: "Success", data: getHistory });
});

export const createHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const {
    user_id,
    txnid,
    to_user,
    from_user,
    admin_id,
    service_name,
    actual_amount,
    pay_amount,
    recharge_type,
    recharge_number,
    commission_amount,
    bene_user,
    operator_name,
    provider,
    category,
    order_id,
    reference_id,
    reference_type,
    dispute_status,
  } = req.body;

  try {
    const historyData: Partial<IHistory> = {
      user_id,
      txnid,
      to_user: to_user ? new Types.ObjectId(to_user) : undefined,
      from_user: from_user ? new Types.ObjectId(from_user) : undefined,
      service_name,
      admin_id: admin_id ? new Types.ObjectId(admin_id) : undefined,
      actual_amount,
      bene_user: bene_user ? new Types.ObjectId(bene_user) : undefined,
      operator_name,
      recharge_type,
      recharge_number,
      commission_amount,
      pay_amount,
      provider: provider ? new Types.ObjectId(provider) : undefined,
      category: category ? new Types.ObjectId(category) : undefined,
      order_id,
      reference_id: reference_id ? new Types.ObjectId(reference_id) : undefined,
      reference_type,
      dispute_status,
    };

    const data = await new HistoryService().createHistory(historyData);

    successResponse(res, { message: "Success", data: data });
  } catch (error: any) {
    throw new Error("Somthing Wrong");
  }
});

export const updateHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { dispute_status, user_id } = req.body;

    const data = { txnid: req.params.id, dispute_status: dispute_status ?? "pending" };
    let response: any;

    if (data.dispute_status === "refund_completed") {
      const where: FilterQuery<any> = {};
      if (data.txnid) {
        where.txnid = { $regex: data.txnid as string, $options: "i" };
      }
      const historyData = await new HistoryService().list(where);
      const payAmount = Number((historyData as any)?.data?.[0]?.pay_amount ?? 0);
      try {
        const userUpdate = await useApi(req, "updateUserWallet", {
          baseURL: userBaseURL,
          data: { amount: payAmount },
          urlParam: user_id,
        });
        response = await new HistoryService().updateHistory(data);
        successResponse(res, { message: userUpdate.message ?? "success" });
        console.log(`Wallet updated successfully for user ${response.user_id}`);
      } catch (walletError: any) {
        console.error("Failed to update wallet in user service:", walletError.message);
      }
    } else {
      response = await new HistoryService().updateHistory(data);
      successResponse(res, { message: successMessage.HISTORY_UPDATE });
    }
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
});

export const deleteHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  successResponse(res, { message: "Success" });
});

export const getOneDayHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const user_id = req.user.id;
  const oneDayData = (await new HistoryService().getOneDayData(user_id)) ?? [];
  const { totalActualAmount = 0, totalPayAmount = 0 } = oneDayData[0] ?? {};

  const savingAmount = totalActualAmount - totalPayAmount;

  const user = await useApi(req, "userFetch", { baseURL: userBaseURL, urlParam: user_id });

  const data = {
    user_wallet_amount: user.data.wallet ?? 0,
    total_actual_amount: totalPayAmount ?? 0,
    today_saving_amount: savingAmount === -1 ? 0 : savingAmount,
  };

  successResponse(res, { message: "Success", data });
});

export const topUsers = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  let { type, id } = req.user;
  let allTransactions: any;
  let userDetails = [];

  if (type.toLowerCase() === "super_admin") {
    allTransactions = await new HistoryService().topTenUsersTransactionData();

    userDetails = await Promise.all(
      allTransactions.map(async (data: any) => {
        const user = await useApi(req, "userFetch", {
          baseURL: userBaseURL,
          urlParam: data._id,
        });
        return { ...data, user: user?.data || null };
      })
    );
  } else if (type.toLowerCase() === "admin") {
    allTransactions = await new HistoryService().topTenUsersUnderDistributorTransactionData(id);

    if (Array.isArray(allTransactions) && allTransactions.length > 0) {
      const topUsers = allTransactions[0].topUsers ?? [];

      userDetails = await Promise.all(
        topUsers.map(async (data: any) => {
          try {
            const user = await useApi(req, "userFetch", {
              baseURL: userBaseURL,
              urlParam: data.user_id,
            });
            return { ...data, user: user?.data ?? null };
          } catch (error) {
            console.error(`Failed to fetch user ${data.user_id || data._id}:`);
            return { ...data, user: null };
          }
        })
      );
    }
  }

  successResponse(res, { message: "Success", data: userDetails });
});

export const getCurrentWeekDailyTotalData = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user.id;
      const timezone = "Asia/Kolkata";

      const startOfWeek = moment().tz(timezone).startOf("week").add(1, "day").startOf("day").utc().toDate();

      const endOfWeek = moment(startOfWeek).add(6, "days").endOf("day").utc().toDate();

      const pipeline = [
        {
          $match: {
            user_id: new mongoose.Types.ObjectId(userId),
            createdAt: { $gte: startOfWeek, $lte: endOfWeek },
            dispute_status: "closed",
          },
        },
        {
          $addFields: {
            localDateStr: {
              $dateToString: {
                format: "%Y-%m-%d",
                date: "$createdAt",
                timezone: timezone,
              },
            },
          },
        },
        {
          $group: {
            _id: "$localDateStr",
            total_transactions: { $sum: 1 },
            total_sales: { $sum: { $toDouble: "$actual_amount" } },
          },
        },
        { $sort: { _id: 1 } },
      ];

      const pipelineData: any = { pipeline, matches: {} };

      const response: any = await new HistoryService().list({}, pipelineData);

      const data = Array.isArray(response?.data) ? response.data : [];

      const weeklySummary = [];
      for (let i = 0; i < 7; i++) {
        const dayDate = moment(startOfWeek).add(i, "days").tz(timezone);
        const dateStr = dayDate.format("YYYY-MM-DD");
        const dayName = dayDate.format("dddd");

        const found = data.find((item: any) => item._id === dateStr);

        weeklySummary.push({
          key: i + 1,
          date: dateStr,
          day: dayName,
          count: found ? found.total_transactions : 0,
          sales: found ? found.total_sales : 0,
        });
      }

      const totalInCome = await new HistoryService().totalPayAmount(userId);

      successResponse(res, {
        message: "Weekly transaction summary",
        data: { weeklySummary, totalInCome },
      });
    } catch (error: any) {
      console.error("Error fetching weekly summary:", error);
      throw new Error(error.message || "Error fetching weekly summary");
    }
  }
);

export const getCurrentYearMonthlyTotalData = expressAsyncHandler(
  async (req: AuthenticatedRequest, res: Response) => {
    try {
      const userId = req.user.id;
      const timezone = "Asia/Kolkata";

      const startOfYear = moment().tz(timezone).startOf("year").startOf("day").utc().toDate();
      const endOfYear = moment().tz(timezone).endOf("year").endOf("day").utc().toDate();

      const pipeline = [
        {
          $match: {
            user_id: new mongoose.Types.ObjectId(userId),
            createdAt: { $gte: startOfYear, $lte: endOfYear },
            dispute_status: "closed",
          },
        },
        {
          $addFields: {
            localMonthStr: {
              $dateToString: {
                format: "%Y-%m",
                date: "$createdAt",
                timezone: timezone,
              },
            },
          },
        },
        {
          $group: {
            _id: "$localMonthStr",
            total_transactions: { $sum: 1 },
            total_sales: { $sum: { $toDouble: "$actual_amount" } },
          },
        },
        { $sort: { _id: 1 } },
      ];

      const pipelineData: any = { pipeline, matches: {} };
      const response: any = await new HistoryService().list({}, pipelineData);

      const data = Array.isArray(response?.data) ? response.data : [];

      const monthlySummary = [];
      const currentYear = moment().year();

      for (let i = 0; i < 12; i++) {
        const monthDate = moment().year(currentYear).month(i).tz(timezone);
        const monthStr = monthDate.format("YYYY-MM");
        const monthName = monthDate.format("MMMM");

        const found = data.find((item: any) => item._id === monthStr);

        monthlySummary.push({
          key: i + 1,
          month: monthName,
          month_key: monthStr,
          count: found ? found.total_transactions : 0,
          sales: found ? found.total_sales : 0,
        });
      }
      const totalInCome = await new HistoryService().totalPayAmount(userId);

      successResponse(res, {
        message: "Current year monthly transaction summary",
        data: { monthlySummary, totalInCome },
      });
    } catch (error: any) {
      console.error("Error fetching monthly summary:", error);
      throw new Error(error.message || "Error fetching monthly summary");
    }
  }
);

export const getLastFiveYearsTotalData = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const timezone = "Asia/Kolkata";

    const startOfPeriod = moment().tz(timezone).subtract(4, "years").startOf("year").utc().toDate();
    const endOfPeriod = moment().tz(timezone).endOf("year").utc().toDate();

    const pipeline = [
      {
        $match: {
          user_id: new mongoose.Types.ObjectId(userId),
          createdAt: { $gte: startOfPeriod, $lte: endOfPeriod },
          dispute_status: "closed",
        },
      },
      {
        $addFields: {
          yearStr: {
            $dateToString: {
              format: "%Y",
              date: "$createdAt",
              timezone: timezone,
            },
          },
        },
      },
      {
        $group: {
          _id: "$yearStr",
          total_transactions: { $sum: 1 },
          total_sales: { $sum: { $toDouble: "$actual_amount" } },
        },
      },
      { $sort: { _id: 1 } },
    ];

    const pipelineData: any = { pipeline, matches: {} };
    const response: any = await new HistoryService().list({}, pipelineData);

    const data = Array.isArray(response?.data) ? response.data : [];

    const currentYear = moment().year();
    const startYear = currentYear - 4;

    const yearlySummary = [];
    for (let year = startYear; year <= currentYear; year++) {
      const yearStr = year.toString();
      const found = data.find((item: any) => item._id === yearStr);

      yearlySummary.push({
        year,
        count: found ? found.total_transactions : 0,
        sales: found ? found.total_sales : 0,
      });
    }
    const totalInCome = await new HistoryService().totalPayAmount(userId);

    successResponse(res, {
      message: "Last 5 years yearly transaction summary",
      data: { yearlySummary, totalInCome },
    });
  } catch (error: any) {
    console.error("Error fetching yearly summary:", error);
    throw new Error(error.message || "Error fetching yearly summary");
  }
});

export const getTotalRevenue = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id, type } = req.user;
  const user_id = req.user.id;
  let data: any;
  if (type === "admin") {
    const adminData = await new HistoryService().getAdminData(id);
    const { totalActualAmount = 0, totalPayAmount = 0 } = adminData[0] ?? {};
    data = {
      total_actual_amount: totalPayAmount ?? 0,
      total_pay_amount: totalPayAmount ?? 0,
    };
  } else if (type === "super_admin") {
    const adminData = await new HistoryService().getSuperAdminData();
    const { totalActualAmount = 0, totalPayAmount = 0 } = adminData[0] ?? {};
    data = {
      total_actual_amount: totalPayAmount ?? 0,
      total_pay_amount: totalPayAmount ?? 0,
    };
  }
  successResponse(res, { message: "Success", data });
});
