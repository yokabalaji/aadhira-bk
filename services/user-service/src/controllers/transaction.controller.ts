import { Request, Response } from "express";
import expressAsyncHandler from "express-async-handler";
import axios from "axios";
import { AuthenticatedRequest } from "@aathiraa/common/dist/middlewares/auth.middleware";
import dotenv from "dotenv";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";
import { successResponse } from "@aathiraa/common/dist/utils/success.response";
import { UpiRepository } from "../repository/upi.repository";
import useApi from "@aathiraa/common/dist/utils/CommunicationManager";
import { UserRepository } from "../repository/user.repository";
dotenv.config();

interface CheckOrderStatusBody {
  client_txn_id: string;
  txn_date: string;
}

interface CreateOrderBody {
  client_txn_id: string;
  amount: string;
  product_info: string;
  customer_name: string;
  customer_email: string;
  customer_mobile: string;
  redirect_url: string;
  udf1?: string;
  udf2?: string;
  udf3?: string;
}

interface CheckTxnWithUtrBody {
  key: string;
  client_txn_id: string;
  utr: string;
}

const { BASE_URL, PORT, UPI_PAYMENT_KEY, CREATE_ORDER_API, CHECK_ORDER_STATUS,REDIRECT_URL,USER_PORT } = process.env;
export const createOrder = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response) => {
  try {
const {type,id}=req.user;
    const { amount, product_info, customer_name, customer_email, customer_mobile, redirect_url } =
      req.body as CreateOrderBody;
      const userBaseURL = `${BASE_URL}${USER_PORT}`;   
       const user_id=id;
       const user:any = await new UserRepository().get({_id:id});
       const oldWalletAmount = user?.wallet;
      if (user?.data?.wallet == 0 || user?.data?.wallet < amount) {
        throw new HttpError(`Low wallet balance. avail: Rs${user.data.wallet}.`, 401);
      }
     const txnAt=  new Date().toLocaleDateString("en-GB").split("/").join("-")
    const client_txn_id = String(new Date().valueOf());
    if (
      !client_txn_id ||
      !amount ||
      !product_info ||
      !customer_name ||
      !customer_email ||
      !customer_mobile
    ) {
      throw new HttpError("Missing required fields", 400);
    }

    const payload = {
      key: UPI_PAYMENT_KEY,
      client_txn_id,
      amount,
      p_info: product_info,
      customer_name,
      customer_email,
      customer_mobile,
      redirect_url:REDIRECT_URL,
    };
    const config = {
      method: "post",
      maxBodyLength: Infinity,
      url: CREATE_ORDER_API,
      headers: { "Content-Type": "application/json" },
      data: JSON.stringify(payload),
    };
    
    const response = await axios(config);
    
    if (!response || response instanceof Error) {
      throw new HttpError("failed creating order for payment", 400);
    }
const order_id=response?.data?.data?.order_id;
   const upiOrderData= await new UpiRepository().create({...payload,txnAt, status: "pending",user_id:id,order_id});   
    successResponse(res, {
      message: "Create order successfully",
      data: response.data,
    });
  } catch (error: any) {
    console.error("Error creating order:", error.message);
    throw new Error(error);
  }
});

export const verifyOrder = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
  try {
    const { client_txn_id,order_id } = req.query;
    let  upiOrderData:any;
    const { type,id }=req.user;
    const user_id=id;
    const userBaseURL = `${BASE_URL}${USER_PORT}`;   
    const user:any = await new UserRepository().get({_id:id});
    
    const oldWalletAmount = user?.wallet;


if(order_id)
{    
 const getCreatedOrder:any = await new UpiRepository().get({ order_id });
  upiOrderData=await new UpiRepository().get({client_txn_id:getCreatedOrder?.client_txn_id});
}else if(client_txn_id){
  upiOrderData=await new UpiRepository().get({client_txn_id});

}else{
  throw new HttpError("Please give order_id or client_txn_id",400)
}

    const data = JSON.stringify({
      key: UPI_PAYMENT_KEY,
      client_txn_id:(upiOrderData?.client_txn_id).toString(),
      txn_date: new Date().toLocaleDateString("en-GB").split("/").join("-"),
    });

    const config = {
      method: "post",
      maxBodyLength: Infinity,
      url: CHECK_ORDER_STATUS,
      headers: { "Content-Type": "application/json" },
      data,
    };

    const response = await axios(config);

    if (!response || response instanceof Error || response?.data?.status==false) {
      throw new HttpError(`${response?.data?.msg}`, 400);
    }
    const amount=upiOrderData?.amount;
    let newWalletAmount;
    if(upiOrderData){
     await new UpiRepository().update(upiOrderData._id,{status: response?.data?.data?.status});
     const userUpdate = await useApi(req, "updateUserWallet", {
      baseURL: userBaseURL,
      urlParam: user_id,
      ...{ data: { amount: Number(-amount) } },
    });
     newWalletAmount = userUpdate?.data?.wallet;
    }

    successResponse(res, {
      message: "Payment Payed Successfully",
      data:{ ...response.data,newWalletAmount,oldWalletAmount},
    });
  } catch (error: any) {
    console.error("Error checking order status:", error.message);
    throw new Error(error);
  }
});

export const checkTxnWithUtr = expressAsyncHandler(async (req: AuthenticatedRequest, res: Response): Promise<void> => {
    try {
      const { key, client_txn_id, utr } = req.body;

      if (!key || !client_txn_id || !utr) {
        throw new HttpError("Missing required fields: key, client_txn_id, utr", 400);
      }

      const data = JSON.stringify({
        key,
        client_txn_id,
        utr,
      });

      const config = {
        method: "post",
        maxBodyLength: Infinity,
        url: "https://api.ekqr.in/api/v2/check_txn_with_utr",
        headers: {
          "Content-Type": "application/json",
        },
        data,
      };

      const response = await axios(config);
      successResponse(res, {
        message: "Transaction status fetched successfully",
        data: response.data,
      });
    } catch (error: any) {
      console.error("Error checking transaction:", error.message);
      throw new Error(error);
    }
  }
);
