import expressAsyncHandler from "express-async-handler";
import { Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import {
  OperatorService,
  ProviderService,
  RechargeService,
  UserCommisionHistoryService,
} from "../repository/operators.repository";
import successMessage from "../lang/success.message";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import axios from "axios";
import { CategoryService } from "../repository/categories.repository";
import { DthPlanService, PlanService } from "../repository/plan.repository";
import { Types } from "mongoose";
import useApi from "@aathiraa/common/dist/utils/CommunicationManager";

const { BASE_URL, USER_PORT } = process.env;
const userBaseURL = `${BASE_URL}${USER_PORT}`;

export const TriggerRecharge = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    let operatorData: any;
    let { user_id, op_code, recharge_number, amount } = req.body;
    const actual_amount = amount;
    const { IPAY_USERNAME, IPAY_TOKEN, MROBOTICS_API_TOKEN, VMAXEC_USERNAME, VMAXEC_PASSWORD, HISTORY_PORT } =
      process.env;
    const historyBaseUrl = `${BASE_URL}${HISTORY_PORT}`;

    const user = await useApi(req, "userFetch", { baseURL: userBaseURL, urlParam: user_id });
    const oldWalletAmount = user?.data?.wallet;
    if (user?.data?.wallet == 0 || user?.data?.wallet < amount) {
      throw new HttpError(`Low wallet balance. avail: Rs${user.data.wallet}.`, 401);
    }

    operatorData = await new OperatorService().get({ op_code, status: "active" });

    if (operatorData instanceof Error) {
      throw new HttpError("Invalid OP code.");
    }

    const category = await new CategoryService().get({ _id: operatorData.category_id });

    const provider: any = await new ProviderService().get({ _id: operatorData.provider });
    if (provider instanceof Error) {
      throw new HttpError("No providers available for the request.");
    }

    const orderid = new Date().valueOf();

    const response = await new RechargeService().create({
      provider: provider._id,
      user_id,
      op_code,
      recharge_number,
      amount,
      orderid,
    });

    if (response instanceof Error) {
      throw new HttpError("Failed creating recharge entry");
    }

    let rechargeResponse: any = {};
    switch (provider.name) {
      case "inspay":
      case "myrc":
        if (!!op_code) {
          const params = {
            username: IPAY_USERNAME,
            token: IPAY_TOKEN,
            opcode: op_code,
            number: recharge_number,
            format: "json",
            amount,
            orderid,
          };
          rechargeResponse = await axios.get(provider.base_url as string, { params });
        }
        break;
      case "mrobotics":
        const payload = {
          api_token: MROBOTICS_API_TOKEN,
          mobile_no: recharge_number,
          company_id: op_code,
          order_id: orderid,
          amount,
          is_stv: "false",
        };
        rechargeResponse = await axios.post(provider.base_url as string, payload);
        break;
      case "vmaxec":
        if (!!op_code) {
          const params = {
            uname: VMAXEC_USERNAME,
            password: VMAXEC_PASSWORD,
            provider: op_code,
            mobno: recharge_number,
            amount,
            uid: orderid,
          };
          const nums = Math.floor(Math.random() * 100000)
            .toString()
            .padStart(9, "0");
          rechargeResponse = await axios.get(provider.base_url as string, { params });
          rechargeResponse = { data: { status: "Success", netid: orderid, transid: nums } };
        }
        break;
      default:
        break;
    }
    if (rechargeResponse instanceof Error) {
      throw new HttpError(rechargeResponse as any);
    }

    const rechargeData: any = await new RechargeService().get({ orderid });
    if (rechargeData instanceof Error || !rechargeData) {
      throw new HttpError(response as any);
    }

    if (rechargeResponse?.data?.status.toLowerCase() == "failure") {
      await new RechargeService().update(rechargeData?._id, { status: rechargeResponse?.data?.status });
      throw new HttpError("Invalid plan amount entered", 404);
    } else {
      let body: any = {};
      switch (provider?.name) {
        case "inspay":
        case "myrc":
          if (!!rechargeResponse?.data) {
            const { txid = "", opid = "" } = rechargeResponse?.data;
            body = { txid, opid };
          }
          break;
        case "mrobotics":
          if (!!rechargeResponse?.data) {
            const { tx_id = "", id = "" } = rechargeResponse?.data;
            body = { txid: tx_id, opid: id };
          }
          break;
        case "vmaxec":
          if (!!rechargeResponse?.data) {
            const { transid = "", netid = "" } = rechargeResponse?.data;
            body = { txid: transid, opid: netid };
          }
          break;
        default:
          break;
      }

      await new RechargeService().update(rechargeData?._id, { status: rechargeResponse?.data?.status, ...body });

      const where: any = { provider: provider?._id, op_code, operator_id: operatorData?._id };
      const commission = (await new RechargeService().getCommissionUser(where)) ?? {
        commission_type: "rupee",
        admin_commission: 0,
      };
      if (commission instanceof Error) {
        throw new HttpError(commission as any);
      }
      let offerAmount = 0;
      if (commission) {
        if (commission.commission_type.toLowerCase() === "rupee") {
          if (commission.admin_commission.toString().includes("-")) {
            amount = amount - commission.admin_commission;
            offerAmount = amount;
          } else {
            amount = amount - commission.admin_commission;
            offerAmount = commission.admin_commission;
          }
        } else if (commission.commission_type.toLowerCase() === "percentage") {
          if (commission.admin_commission.toString().includes("-")) {
            offerAmount = (amount * commission.admin_commission) / 100;
            amount = amount - offerAmount;
          } else {
            offerAmount = (amount * commission.admin_commission) / 100;
            amount = amount - offerAmount;
          }
        }
      }

      const userUpdate = await useApi(req, "updateUserWallet", {
        baseURL: userBaseURL,
        urlParam: user_id,
        ...{ data: { amount: Number(-amount) } },
      });
      const newWalletAmount = userUpdate?.data?.wallet;
      const { txid, opid } = body;
      const postHistory = await useApi(req, "postHistory", {
        baseURL: historyBaseUrl,
        data: {
          user_id: user_id,
          txnid: txid,
          admin_id: user?.data?.admin_id,
          to_user: undefined,
          from_user: undefined,
          service_name: "Recharge",
          recharge_type: category?.name,
          recharge_number,
          commission_amount: offerAmount,
          actual_amount: actual_amount,
          pay_amount: amount,
          provider: provider._id,
          operator_name: operatorData.operator,
          category: commission?.category_id,
          order_id: opid,
          dispute_status: "closed",
          reference_id: response._id,
          reference_type: "recharge_history",
        },
      });

      if (postHistory instanceof Error) {
        throw new HttpError(postHistory as any);
      }

      const userNotification = await useApi(req, "postNotificationUser", {
        baseURL: userBaseURL,
        ...{
          data: {
            title: `${category?.name} Recharge Successful`,
            desc: `${category?.name} recharge of ₹${amount} was successful.`,
            type: `${category?.name}`,
            status: "success",
          },
        },
      });

      if (userUpdate.success) {
        const commisionData: any = {
          recharge_id: response._id,
          commission_amount: offerAmount,
          category_id: operatorData?.category_id,
          date: rechargeData.createdAt,
          amount,
        };
        await new UserCommisionHistoryService().createUserCommision(commisionData);
        successResponse(res, {
          message: successMessage.RECHARGE_SUCCESS,
          data: {
            oldWalletAmount,
            newWalletAmount,
            offer_amount: amount,
            recharge_type: category?.name,
            recharge_number,
            actual_amount: actual_amount,
            commission_amount: offerAmount,
            txnid: txid,
            Date: rechargeData.createdAt,
            order_id: opid,
          },
        });
      } else {
        new HttpError("Error updating wallet balance");
      }
    }
  } catch (error: any) {
    throw error;
  }
});

export const planList = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userType = req.user.type;

    let responseData: { message: string; data: any };
    let operatorData: any;
    let { type, provider } = req.query;
    const { MPLAN_API_KEY, EKYCHUB_USERNAME, EKYCHUB_TOKEN }: any = process.env;
    const orderid = new Date().valueOf();
    let providers: any = await new ProviderService().get({ _id: provider });
    if (providers instanceof Error || !providers) {
      throw new HttpError("No providers available for the request.");
    }

    let payload: any = {};
    if (providers.name == "ekychub") {
      payload.username = EKYCHUB_USERNAME;
      payload.token = EKYCHUB_TOKEN;
      payload.orderid = orderid;
    } else {
      payload.apikey = MPLAN_API_KEY;
    }

    if ("operator" in req.query) {
      operatorData = await new OperatorService().get({ op_code: req.query.operator });
      if (operatorData instanceof Error) {
        throw new HttpError("Invalid Operator.");
      }

      if (providers.name == "ekychub") {
        payload.opcode = req.query.operator;
        delete payload.operator;
      } else {
        payload.operator = operatorData.op_code;
      }
    }
    let planResponseData: any = {};
    let response: any;
    if (providers.name == "mplan") {
      switch (String(type).toUpperCase()) {
        case "CUSTOMER_PREPAID":
          type = "plans.php";
          payload = { ...payload, offer: "roffer", tel: req.query.tel };
          break;
        case "PREPAID":
          type = "plans.php";
          payload = { ...payload, cricle: req.query.circle };
          break;
        case "DTH_CUSTOMER":
          type = "Dthinfo.php";
          payload = { ...payload, offer: "roffer", tel: req.query.customer_id };
          break;
        case "DTH_FETCH":
          type = "dthplans.php";
          payload = { ...payload };
          break;
        case "DTH_ROFFER":
          type = "DthRoffer.php";
          payload = { ...payload, offer: "roffer", tel: req.query.tel };
          break;
        case "ELECTRICITY":
          type = "electricinfo.php";
          payload = { ...payload, offer: "roffer", tel: req.query.tel };
          break;
        case "OPERATOR_FETCH":
          type = "operatorinfo.php";
          providers.base_url = "http://operatorcheck.mplan.in/api/";
          payload = { apikey: MPLAN_API_KEY, tel: req.query.tel };
          break;
        case "DTH_OPERATOR":
          type = "dthoperatorinfo.php";
          payload = { apikey: MPLAN_API_KEY, tel: req.query.tel };
          break;
        case "POSTPAID":
          type = "Bsnl.php";
          payload = { ...payload, offer: "roffer", tel: req.query.tel, stdcode: req.query.stdcode };
          break;
        case "ROFFER":
          type = "plans.php";
          payload = { ...payload, cricle: req.query.circle };
          break;
        case "PLAN_FETCH":
          type = "plans.php";
          payload = { ...payload, cricle: req.query.circle };
          break;
        case "DTH_CUSTOMER":
          type = "Dthinfo.php";
          payload = { ...payload, offer: "roffer", cricle: req.query.circle };
          break;
        case "DTH_HEAVY_REFRESH":
          type = "Dthheavy.php";
          payload = { ...payload, cricle: req.query.circle };
          break;
        case "ELECTRIC_CUSTOMER":
          type = "electricinfo.php";
          payload = { ...payload, offer: "roffer", tel: req.query.tel, cricle: req.query.circle };
          break;
        case "FASTAG":
          type = "Fastag.php";
          payload = { ...payload, vehicle_number: String(req.query.vehicle_number).toUpperCase() };
          break;
        default:
          type = "plans.php";
          payload = { ...payload, cricle: req.query.circle };
          break;
      }
    } else if (providers.name == "ekychub") {
      switch (String(type).toUpperCase()) {
        case "OPERATOR_FETCH":
          type = "operator_fetch";
          payload = { ...payload, mobile: req.query.tel };
          break;
        case "PLAN_FETCH":
          type = "operator_plan_fetch";
          payload = { ...payload, mobile: req.query.tel, circle: req.query.circleCode };
          break;
        case "DTH_FETCH":
          type = "dth_plan_fetch";
          payload = { ...payload, dth_number: req.query.customer_id };
          break;
        case "DTH_CUSTOMER":
          type = "dth_info";
          payload = { ...payload, dth_number: req.query.customer_id };
          break;
        case "BILL_FETCH":
          type = "bill_fetch";
          payload = { ...payload, consumer_id: req.query.customer_id };
          break;
        case "FASTAG":
          type = "fastag";
          payload = { ...payload, vehicle_number: String(req.query.vehicle_number).toUpperCase() };
          break;
        default:
          break;
      }
    } else {
      throw new HttpError("Invalid provider id.");
    }
    if (userType.toLowerCase() === "super_admin") {
      if (String(type).toLowerCase() == "operator_plan_fetch") {
        response = await axios(`${providers.base_url}/${type}`, { params: payload });
        const operator = response?.data?.Operator;
        if (response) {
          await new PlanService().deleteMany([operator]);
          await new PlanService().bulkCreate(response);
        }
      } else if (String(type).toLowerCase() == "dth_plan_fetch") {
        response = await axios(`${providers.base_url}/${type}`, { params: payload });

        const operator = response?.data?.Operator;

        if (response) {
          await new DthPlanService().deleteMany([operator]);

          await new DthPlanService().bulkCreate(response);
        }
      } else {
        response = await axios(`${providers.base_url}/${type}`, { params: payload });
      }
      responseData = { message: "Failed fetched plan data", data: [] };
      if (!!response?.data?.status) {
        if ("records" in response?.data) response = response?.data?.records;
        else response = response?.data;
        responseData.message = "Successfully fetched plan data";
        responseData.data = response;
      }
      planResponseData = responseData;
    } else {
      if (String(type).toLowerCase() == "operator_plan_fetch") {
        const operator = await operatorData?.operator.toLowerCase();
        const response = await new PlanService().getFetchDataBasedOperator(operator);
        planResponseData = { message: "Recharge list fetched successfully", data: response };
      } else if (String(type).toLowerCase() == "dth_plan_fetch") {
        const operator = await operatorData?.operator.toLowerCase();
        const response = await new DthPlanService().getFetchDataBasedOperator(operator);
        planResponseData = { message: "DTH list fetched successfully", data: response };
      } else {
        if (providers.name == "mplan") {
          const planResponse: any = await axios(`${providers.base_url}/${type}`, { params: payload });
          planResponseData = { message: "Data fetched successfully", data: planResponse.data?.records[0] };

        }else{
          const planResponse: any = await axios(`${providers.base_url}/${type}`, { params: payload });
          planResponseData = { message: "Data fetched successfully", data: planResponse.data.data[0] };
        }
      }
    }
    if ("data" in planResponseData) {
      response = planResponseData;
    }
    successResponse(res, { message: "Recharge list fetched successfully", data: { ...response } });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const TransactionHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const where: any = { ...(req.query || {}) };

    if (where.like) {
      where["$or"] = [
        { recharge_number: { $regex: where.like, $options: "i" } },
        { orderid: { $regex: where.like, $options: "i" } },
        { amount: { $regex: where.like, $options: "i" } },
        { txid: { $regex: where.like, $options: "i" } },
      ];
    }
    if ("user_id" in req.params) {
      where.user_id = req.params.user_id;
    }
    const { data: RechargeData, count }: any = await new RechargeService().list({ ...where });

    if (!RechargeData?.length || RechargeData instanceof Error) {
      successResponse(res, { message: "No transaction available", data: [] });
    } else {
      const data = [];

      for (const [index, { user_id, provider, op_code, _doc }] of RechargeData.entries()) {
        const operator: any = await new OperatorService().get({ op_code });
        if (operator instanceof Error) {
          throw new HttpError(`Operator Not found`, 401);
        }
        data[index] = { ..._doc, operator: operator?._doc || {} };

        const providerData: any = await new ProviderService().get({ _id: provider });
        if (operator instanceof Error) {
          throw new HttpError(`Provider Not found`, 401);
        }
        data[index] = { ...data[index], provider: providerData?._doc || {} };

        const category: any = await new CategoryService().get({ _id: operator.category_id });
        if (operator instanceof Error) {
          throw new HttpError(`Category Not found`, 401);
        }
        data[index] = { ...data[index], category: category?._doc || {} };

        const user = await useApi(req, "userFetch", { baseURL: userBaseURL, urlParam: user_id });
        if (user instanceof Error) {
          throw new HttpError(`User Not found`, 401);
        }
        const { name, email, mobile, admin_id } = user;
        data[index] = { ...(data[index] || {}), user: { name, email, mobile, admin_id } };
      }

      successResponse(res, { message: "Recharge list fetched successfully", data, count });
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const getRechargeHistory = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const userId = req.user.id;
    const user = new Types.ObjectId(userId);
    const data = await new UserCommisionHistoryService().getCommissionByUserId(user);
    successResponse(res, { message: "Recharge list fetched successfully", data: data });
  } catch (error: any) {
    throw new Error(error);
  }
});
