import expressAsyncHandler from "express-async-handler";
import { Request, Response } from "express";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import moment from "moment";
import {
  BeneficiaryRepository,
  FundRequestRepository,
  SenderRepository,
  TransactionRepository,
} from "../repository/fund-request.repository";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import successMessage from "../lang/success.message";
import useApi from "@aathiraa/common/dist/utils/CommunicationManager";
import errorMessage from "../lang/error.message";
import qs from "qs";
import axios from "axios";

const { BASE_URL, HISTORY_PORT,USER_PORT } = process.env;

export const listFundRequest = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, type } = req.user;
    const { like, limit, page, sender_type, ...rest } = req.query;
    let where: any = { ...rest };

    if (!!like) {
      where["$or"] = [
        { reference_id: { $regex: like, $options: "i" } },
        { payment_mode: { $regex: like, $options: "i" } },
      ];
    }
    if (type === "user") {
      where["sender_id"] = id;
    }
    if (type === "admin" && sender_type != undefined) {
      where["$or"] = [{ receiver_id: id }, { sender_id: id }];
    } else if (type === "admin") {
      where["sender_id"] = id;
    }

    const pageNum = page ? parseInt(page as string, 10) : 1;
    const limitNum = limit ? parseInt(limit as string, 10) : 10;
    if (sender_type) {
      where.sender_type = sender_type;
    }
    where.page = pageNum;
    where.limit = limitNum;
    let { data, count, error, status }: any = await new FundRequestRepository().list({ ...where });
    if (error == "No Data found for this request" || data === undefined) {
      successResponse(res, { message: successMessage.DATA_SUCCESS, data: [], count: 0 });
    } else {
      if (error) {
        throw new HttpError(error, status);
      }
      let users: any;
      if ((type === "admin" || type==="super_admin") && sender_type !== "user") {
        users = await useApi(req, "adminFetch", {
          params: {
            _id: data?.map((item: any) => item.sender_id).join(","),
            is_super_admin: type === "super_admin" ? true : false,
          },
        });
      } else if (String(sender_type).toLowerCase() === "user" || type === "user" ) {
        users = await useApi(req, "userFetch", {
          params: { _id: data?.map((item: any) => item.sender_id).join(",") },
        });
      }
      if (!!users?.data && users?.data?.length) {
        data = data?.map((item: any) => ({
          ...item._doc,
          user: users?.data.find((i: any) => i._id === item.sender_id),
        }));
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

export const getFundRequest = expressAsyncHandler(async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new FundRequestRepository().get({ _id: id });
    if (data instanceof Error) {
      throw data;
    }
    successResponse(res, { message: successMessage.DATA_SUCCESS, data });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createFundRequest = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id, type } = req.user;
    let data = req.body;
    const userBaseURL = `${BASE_URL}${USER_PORT}`;
    let message: any;
    if (["admin", "user"].includes(type)) {
      data["sender_type"] = type;
      message = successMessage.REQUEST_SUBMITTED;
    } else if (type === "super_admin") {
      const responseData = await useApi(req, data.sender_type == "admin" ? "adminFetch" : "userFetch", {
        params: { _id: data.sender_id },
      });
      if (responseData instanceof Error || !responseData) {
        throw new HttpError("User not found");
      }

      await useApi(req, data.sender_type == "admin" ? "updateAdminWallet" : "updateUserWallet", {
        data: { amount: data.amount },
        urlParam: responseData?.data[0]?._id,
      });
      data["status"] = "approved";
      message = successMessage.FUND_TRANSFERED;
    }
    const response = await new FundRequestRepository().create(data);
    if (response instanceof Error) {
      throw response;
    }
    const userNotification = await useApi(req, "postNotificationUser", {
      baseURL: userBaseURL,
      ...{ data: { 
        title: `FUND Request Successful`,
        desc: `FUND of ₹${data.amount } was successful.`,
        type: `FUND`,
        status: "success"
      } },
    });
    successResponse(res, { message });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const verifyFundRequest = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  const { id: _id, type } = req.user;
  const historyBaseUrl = `${BASE_URL}${HISTORY_PORT}`;
  const userBaseUrl=`${BASE_URL}${USER_PORT}`;
  try {
    const data: any = await new FundRequestRepository().get({ _id: req?.params?.id });
    if (data instanceof Error || !data) {
      throw new HttpError("No Fund request found");
    }

    if (data.status !== "pending") {
      throw new HttpError("Fund request already responded");
    }

    let response: any;
    if (type === "admin" && data?.sender_type === "user") {
      const adminData = await useApi(req, "adminFetch", { params: { _id } });
      if (!!adminData?.data?.length) {
        if (adminData?.data?.[0]?.wallet <= data.amount) {
          throw new HttpError(`Admin balance is low to process. Avail Bal: ${adminData?.data?.[0].wallet}`);
        }
        response = await useApi(req, "updateUserWallet", {
          data: { amount: Number(data.amount) },
          urlParam: data.sender_id,
        });
        await useApi(req, "updateAdminWallet", {
          data: { amount: -Number(data.amount) },
          urlParam: adminData?.data?.[0]?._id,
        });
        await new FundRequestRepository().update(req?.params?.id, { status: "approved" });
      } else {
        throw new HttpError("Admin data not found");
      }
    }

    if (type === "super_admin" && data?.sender_type === "user") {
      const UserData = await useApi(req, "userFetch", { params: { _id: data.sender_id } });
      if (UserData instanceof Error || !UserData) {
        throw new HttpError("User data not found");
      }
      response = await useApi(req, "updateUserWallet", {
        baseURL: userBaseUrl,
        data: { amount: data.amount },
        urlParam: data.sender_id,
      });
      await new FundRequestRepository().update(req?.params?.id, { status: "approved" });
    } else if (type === "super_admin" && data?.sender_type === "admin") {
      const adminData = await useApi(req, "adminFetch", { params: { _id: data.sender_id } });
      if (adminData instanceof Error || !adminData) {
        throw new HttpError("User data not found");
      }
      if (data?.sender_type === "admin") {
        response = await useApi(req, "updateAdminWallet", {
          data: { amount: Number(data?.amount) },
          urlParam: adminData?.data?.[0]?._id,
        });
      }
      await new FundRequestRepository().update(req?.params?.id, { status: "approved" });
    }

    if (response instanceof Error || !response) {
      throw new HttpError("Failure on updating user wallet.");
    }
    const postHistory = await useApi(req, "postHistory", {
      baseURL: historyBaseUrl,
      data: {
        user_id: _id,
        txnid: req?.params?.id,
        admin_id: data?.receiver_id,
        to_user: data?.receiver_id,
        from_user: data?.sender_id,
        service_name: "Fund_service",
        recharge_type: undefined,
        recharge_number: undefined,
        commission_amount: undefined,
        actual_amount: undefined,
        pay_amount: data?.amount,
        provider: undefined,
        operator_name: undefined,
        category: undefined,
        order_id: req?.params?.id,
        dispute_status: "closed",
        reference_id: req?.params?.id,
        reference_type: "Transfer",
      },
    });

    if (postHistory instanceof Error) {
      throw new HttpError(postHistory as any);
    }
    const userNotification = await useApi(req, "postNotificationUser", {
      baseURL: userBaseUrl,
      ...{ data: { 
        title: `FUND Request Successful added`,
        desc: `FUND of ₹${data.amount } was successfully added.`,
        type: `FUND`,
        status: "success"
      } },
    });

    if(userNotification instanceof Error){
      throw new HttpError(userNotification as any);

    }
    if (response) successResponse(res, { message: successMessage.FUND_TRANSFERED });
  } catch (error: any) {
    console.error("error on updating fund:", error);
    throw new Error(error);
  }
});

export const updateFundRequest = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const id = req.params.id;
    const getFund = await new FundRequestRepository().get({ _id: id });
    if (getFund) {
      const result = await new FundRequestRepository().update(id, { ...req.body });
      if (result) {
        successResponse(res, { message: successMessage.FUND_UPDATED });
      }
    } else {
      throw new HttpError(errorMessage.NOT_FOUND);
    }
  } catch (error: any) {
    throw new Error(error);
  }
});

export const deleteFundRequest = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { id } = req.params;
    const data = await new FundRequestRepository().delete(id);
    if (data instanceof Error) {
      throw data;
    }
    successResponse(res, { message: successMessage.FUND_DELETE, data });
  } catch (error: any) {
    throw new Error(error);
  }
});

export const createOnboardingUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { senderGender, senderName, senderMobileNo } = req.body;
    const { id, type } = req.user;
    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL, BASE_URL, USER_PORT } =
      process.env;
    const userBaseURL = `${BASE_URL}${USER_PORT}`;
    const user_id = id;
    const formData = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      senderMobileNo: senderMobileNo,
      senderName: senderName,
      senderGender: senderGender,
    };

    const { data } = await axios.post(`${MONEYTRANSFER_BASEURL}/dmt/senderregistration`, qs.stringify(formData), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (data.status === "error" || data.message === "Customer already exist") {
      throw new HttpError(data?.message, 400);
    }

    const senderData: any = await new SenderRepository().create({
      ...formData,
      senderID: data?.data.senderID,
      user_id: id,
    });
    if (senderData instanceof Error) {
      throw new Error(data.message);
    }
    const userUpdate = await useApi(req, "updateUser", {
      baseURL: userBaseURL,
      urlParam: user_id,
      ...{ data: { sender_id: data?.data.senderID, sender_mobile: data?.data.senderMobileNo } },
    });

    successResponse(res, { message: `${data.message}`, data });
  } catch (error) {
    throw error;
  }
});

export const sendOtpOnboardingUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { senderId, senderMobileNo } = req.body;

    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL } = process.env;

    const formData = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      senderMobileNo: senderMobileNo,
      senderId: senderId,
      otpReference: "senderVerification",
    };
    const { data } = await axios.post(`${MONEYTRANSFER_BASEURL}/dmt/receiveotp`, qs.stringify(formData), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    if (data.status === "error") {
      throw new HttpError(data.message, 400);
    }

    successResponse(res, { message: "Create Onboarding user", data });
  } catch (error) {
    throw error;
  }
});

export const verifyOnboardingUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { senderId, senderMobileNo, otp } = req.body;

    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL } = process.env;

    const formData = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      senderMobileNo: senderMobileNo,
      senderId: senderId,
      otp: otp,
      otpReference: "senderVerification",
    };
    const { data } = await axios.post(`${MONEYTRANSFER_BASEURL}dmt/verifyotp`, qs.stringify(formData), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });
    if (data.status === "error") {
      throw new HttpError(data.message, 400);
    }

    const findOnboardingUser: any = await new SenderRepository().get({ senderMobileNo });
    await new SenderRepository().update(findOnboardingUser?.id, {
      isVerified: true,
    });
    successResponse(res, { message: "Verified Onboarding user", data });
  } catch (error) {
    throw error;
  }
});

export const createBenificiaryUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const {
      senderId,
      senderMobileNo,
      beneficiaryName,
      beneficiaryAccNo,
      bankIfscCod,
      beneficiaryBankName,
      beneficiaryMobileNumber,
      trnasferMode,
    } = req.body;

    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL, SENDER_MOBILE_NO, SENDER_ID } =
      process.env;

    const formData = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      senderMobileNo: Number(senderMobileNo),
      senderId: senderId,
      beneficiaryAccNo,
      beneficiaryName,
      bankIfscCod,
      beneficiaryBankName,
      beneficiaryMobileNumber,
      trnasferMode,
    };
    const { data } = await axios.post(`${MONEYTRANSFER_BASEURL}dmt/addBeneficiary`, qs.stringify(formData), {
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
    });

    if (data.status === "error" || data?.code === 0) {
      throw new HttpError(data.message, 400);
    }

    const dbData = {
      bene_name: beneficiaryName,
      bene_accno: beneficiaryAccNo,
      bene_mobno: beneficiaryMobileNumber,
      bene_bank: beneficiaryBankName,
      bene_ifsc: bankIfscCod,
      bene_id: data?.data?.beneficiaryId,
      trnasferMode: trnasferMode,
      user_id: req.user.id,
    };

    const beneData = await new BeneficiaryRepository().create(dbData);

    successResponse(res, { message: "Create Beneficiary user", data });
  } catch (error) {
    throw error;
  }
});

export const getBenificiaryUser = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { senderId, senderMobileNo, beneficiaryId } = req.body;
    const { type } = req.user;

    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL, SENDER_MOBILE_NO, SENDER_ID } =
      process.env;

    let formData: any = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      senderMobileNo: senderMobileNo,
      senderId: senderId,
    };

    let dataResponse;
    if (type.toLowerCase() == "user" || "admin") {
      if (!beneficiaryId) {
        dataResponse = await new BeneficiaryRepository().getBeneficiariesByUser(req.user.id);
      } else {
        dataResponse = await new BeneficiaryRepository().findOneBenifiary(beneficiaryId);
      }
    } else if (type.toLowerCase() == "super_admin") {
      if (!beneficiaryId) {
        const { data } = await axios.post(`${MONEYTRANSFER_BASEURL}/dmt/getbeneficiary`, qs.stringify(formData), {
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
        });
        dataResponse = data;
      } else {
        formData.beneficiaryId = beneficiaryId;

        const { data } = await axios.post(
          `${MONEYTRANSFER_BASEURL}/dmt/getbeneficiaryname`,
          qs.stringify(formData),
          {
            headers: { "Content-Type": "application/x-www-form-urlencoded" },
          }
        );
        dataResponse = data;
      }
    }

    if (dataResponse.status === "error") {
      throw new HttpError(dataResponse.message, 400);
    }

    successResponse(res, { message: "Get beneficiary user", data: dataResponse });
  } catch (error) {
    throw error;
  }
});

export const getBenificiaryUserDb = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page, limit, ...rest } = req.query;
    const { type, id } = req.user;
    const where: any = { ...rest };

    let dataResponse;
    const pageNum = page ? parseInt(page as string, 10) : 1;
    const limitNum = limit ? parseInt(limit as string, 10) : 10;
    where.page = pageNum;
    where.limit = limitNum;

    if (type.toLowerCase() == "user" || "admin") {
      where.user_id = id;

      dataResponse = await new BeneficiaryRepository().list(where);
    } else if (type.toLowerCase() == "super_admin") {
      dataResponse = await new BeneficiaryRepository().list(where);
    }

    successResponse(res, { message: "Get beneficiary user", data: dataResponse });
  } catch (error: any) {
    throw error;
  }
});

export const getBenificiaryDetails = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { senderId, beneficiaryId } = req.body;

    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL, SENDER_ID } = process.env;

    const formData = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      beneficiaryId,
      senderId: senderId,
    };
    const { data } = await axios.post(
      `${MONEYTRANSFER_BASEURL}/dmt/getbeneficiarydetails`,
      qs.stringify(formData),
      {
        headers: {
          "Content-Type": "application/x-www-form-urlencoded",
        },
      }
    );
    if (data.status === "error") {
      throw new HttpError(data.message, 400);
    }

    successResponse(res, { message: "Get benificiary user", data });
  } catch (error) {
    throw error;
  }
});

export const transferMoney = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { type, id } = req.user;
    const userBaseURL = `${BASE_URL}${USER_PORT}`;
    const historyBaseUrl = `${BASE_URL}${HISTORY_PORT}`;


    const user_id = id;
    const { apiToken, apiUserId, senderId, senderMobileNo, beneficiaryId, transferType, amount } = req.body;

    const user = await useApi(req, "userFetch", { baseURL: userBaseURL, urlParam: user_id });
    const oldWalletAmount = user?.data?.wallet;
    if (user?.data?.wallet == 0 || user?.data?.wallet < amount) {
      throw new HttpError(`Low wallet balance. avail: Rs${user.data.wallet}.`, 401);
    }
    const validTransferTypes = ["IMPS", "NEFT", "RTGS"];
    if (!validTransferTypes.includes(transferType)) {
      throw new HttpError(`Invalid transferType. Allowed values: ${validTransferTypes.join(", ")}`, 400);
    }

    const { MONEYTRANSFER_APIUSERID, MONEYTRANSFER_APITOKEN, MONEYTRANSFER_BASEURL, SENDER_MOBILE_NO, SENDER_ID } =
      process.env;

    const formData = {
      apiToken: MONEYTRANSFER_APITOKEN,
      apiUserId: MONEYTRANSFER_APIUSERID,
      senderId: senderId,
      senderMobileNo: senderMobileNo,
      beneficiaryId,
      transferType,
      amount,
    };

    const { data } = await axios.post(`${MONEYTRANSFER_BASEURL}/dmt/moneytransfer`, qs.stringify(formData), {
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
    });

    if (data.status === "error") {
      throw new HttpError(data.message, 400);
    }
    delete data["Transaction date"];

  const transactionData:any =  await new TransactionRepository().create({ ...data, transactionDate: new Date(), user_id: req?.user?.id,admin_id:user?.admin_id });

    const userUpdate = await useApi(req, "updateUserWallet", {
      baseURL: userBaseURL,
      urlParam: user_id,
      ...{ data: { amount: Number(-amount) } },
    });

    const postHistory = await useApi(req, "postHistory", {
      baseURL: historyBaseUrl,
      data: {
        user_id: id,
        txnid: transactionData?.id ?? "",
        admin_id:  user?.data?.admin_id  ?? undefined,
        to_user: transactionData?._id ?? undefined,
        bene_user:transactionData?._id ?? undefined,
        from_user: id,
        service_name: "Fund_service",
        recharge_type: "Money_Tranfer",
        recharge_number: transactionData?.accountno ?? "",
        commission_amount: undefined,
        actual_amount: amount,
        pay_amount: amount,
        provider: undefined,
        operator_name: undefined,
        category: undefined,
        order_id: transactionData?._id ?? "",
        dispute_status: "closed",
        reference_id:transactionData?._id ?? "",
        reference_type: "Transfer",
      },
    });

    if (postHistory instanceof Error) {
      throw new HttpError(postHistory as any);
    }
    const newWalletAmount = userUpdate?.data?.wallet;

    successResponse(res, {
      message: "Money transfer successful",
      data: { ...data, newWalletAmount, oldWalletAmount },
    });
  } catch (error) {
    throw error;
  }
});

export const topTenDistibutor = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { ADMIN_PORT, BASE_URL } = process.env;
    const userBaseURL = `${BASE_URL}${ADMIN_PORT}`;
    let allTransactions = await new FundRequestRepository().topTenDisputorTransactionData();
    const userDetails = await Promise.all(
      allTransactions.map(async (data) => {
        const user = await useApi(req, "adminFetch", {
          baseURL: userBaseURL,
          urlParam: data._id,
        });

        const adminData = {
          _id: user?.data?._id,
          name: user?.data?.name,
          email: user?.data?.email,
          mobile: user?.data?.mobile,
        };
        return { ...data, user: adminData || null };
      })
    );

    successResponse(res, { message: "Success", data: userDetails });
  } catch (error) {
    throw error;
  }
});

export const moneyTransactionList = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
    const { page, limit, like, sort, to_date, from_date, ...rest } = req.query;
    const where: any = { ...rest };

    if (like) {
      where["$or"] = [
        { accountno: { $regex: like, $options: "i" } },
        { bankname: { $regex: like, $options: "i" } },
        { beneficiaryname: { $regex: like, $options: "i" } },
        { transfertype: { $regex: like, $options: "i" } },
        { beneficiaryPhone: { $regex: like, $options: "i" } },
        { systemTransId: { $regex: like, $options: "i" } },
      ];
    }

    if (from_date && to_date) {
      const fromDate = moment(from_date as string, "YYYY-MM-DD")
        .startOf("day")
        .toDate();
      const toDate = moment(to_date as string, "YYYY-MM-DD")
        .endOf("day")
        .toDate();

      where.transactionDate = {
        $gte: fromDate,
        $lte: toDate,
      };
    }

    if (sort) {
      where.sort = sort;
    }

    const pageNumber = parseInt(page as string, 10) || 1;
    const limitNumber = parseInt(limit as string, 10) || 10;
    where.page = pageNumber;
    where.limit = limitNumber;

    const { data, count, error } = await new TransactionRepository().list(where);

    if (error) {
      throw new HttpError("failed to fetch the data", 400);
    }

    return successResponse(res, { message: "Success", data, count });
  } catch (error) {
    throw new Error(`${error}`);
  }
});
