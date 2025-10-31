import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { FundRequest, IFundRequest } from "../models/fund-request.model";
import { ISender, SenderModel } from "../models/onboarding-user.model";
import { BeneficiaryModel, IBeneficiary } from "../models/benificiary-user.model";
import { ITransaction, TransactionModel } from "../models/transaction.model";

export class FundRequestRepository extends Repository<IFundRequest> {
  constructor() {
    super(FundRequest, []);
  }

  async topTenDisputorTransactionData() {
    const historyData = await FundRequest.aggregate([
      {
        $match: { sender_type: "admin" },
      },
      {
        $group: {
          _id: "$sender_id",
          total_amount: { $sum: "$amount" },
          total_transactions: { $sum: 1 },
        },
      },
      {
        $sort: { total_amount: -1 },
      },
      {
        $limit: 10,
      },
    ]);

    return historyData;
  }
}

export class SenderRepository extends Repository<ISender> {
  constructor() {
    super(SenderModel, []);
  }
}

export class BeneficiaryRepository extends Repository<IBeneficiary> {
  constructor() {
    super(BeneficiaryModel, []);
  }

  async getBeneficiariesByUser(id: any) {
    try {
      const data = await BeneficiaryModel.find({ user_id: id });
      return data;
    } catch (error) {
      console.error("Error fetching beneficiaries:", error);
      throw error;
    }
  }

  async findOneBenifiary(id: any) {
    try {
      const data = await BeneficiaryModel.findOne({ bene_id: id });
      return data;
    } catch (error) {
      throw error;
    }
  }
}

export class TransactionRepository extends Repository<ITransaction> {
  constructor() {
    super(TransactionModel, []);
  }
}
