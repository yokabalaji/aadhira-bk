import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IPlan, PlanModel } from "../models/plan.model";
import { DthDataModel, IDthData } from "../models/dth.plan.model";

export interface IRechargePlan {
  _id: string;
  operator?: string;
  category?: string;
  rs?: string;
  validity?: string;
  desc?: string;
  last_update?: string;
  additionalFields?: Record<string, any>;
  __v?: number;
}

export interface IRechargeResponse {
  success: boolean;
  message: string;
  data: IRechargePlan[];
}

export class PlanService extends Repository<IPlan> {
  constructor() {
    super(PlanModel, []);
  }
  async bulkCreate(data: any = []) {
    const operator = data?.data?.Operator;
    const plansData = data?.data?.data;
    try {
      for (const categoryKey in plansData) {
        const plansArray = plansData[categoryKey];
        for (const plan of plansArray) {
          const newPlan = new PlanModel({
            operator,
            category: categoryKey,
            rs: plan.rs,
            validity: plan.validity,
            desc: plan.desc,
            last_update: plan.last_update,
            additionalFields: { type: plan.Type },
          });
          await newPlan.save();
        }
      }
    } catch (error) {
      console.error("Error inserting plans:", error);
    }
    return await PlanModel.insertMany(data);
  }

  async deleteMany(operator: string[]) {
    try {
      const deleteData = await PlanModel.deleteMany({ operator: { $in: operator } });
      return deleteData;
    } catch (error) {
      throw error;
    }
  }

  async getAll() {
    try {
      const plans = await PlanModel.find();
      return await plans;
    } catch (error) {
      console.error({ error: "Failed to fetch plans" });
    }
  }

  // async getFetchDataBasedOperator(operator: string) {
  //   try {
  //     const plans = await PlanModel.find({ operator: { $regex: new RegExp(operator, "i") } }).lean();
  //     const filteredPlans = plans.map(({ __v, ...rest }) => rest);
  //     return filteredPlans;
  //   } catch (error: any) {
  //     console.error({ error: "Failed to fetch plans", details: error.message });
  //     throw new Error("Failed to fetch plans");
  //   }
  // }
  async getFetchDataBasedOperator(operator: string) {
    try {
      let plans;
      let normalizedOperator = operator.replace(/\s+/g, "").toLowerCase();

      let regexPattern = normalizedOperator.split("").join("\\s*");
      if (operator == "vodafone idea" || operator == "vodafone") {
        const regexPatterns = ["vodafone", "idea"].map((word) => ({
          operator: { $regex: word, $options: "i" },
        }));

        plans = await PlanModel.find({ $or: regexPatterns }).lean();
      } else {
        plans = await PlanModel.find({
          operator: { $regex: regexPattern, $options: "i" },
        }).lean();
      }
      const filteredPlans = plans.map(({ __v, ...rest }) => rest);
      return filteredPlans;
    } catch (error: any) {
      console.error({ error: "Failed to fetch plans", details: error.message });
      throw new Error("Failed to fetch plans");
    }
  }
}

export class DthPlanService extends Repository<IDthData> {
  constructor() {
    super(DthDataModel, []);
  }
  async bulkCreate(data: any) {
    try {
      if (!data || !data.data || !data.data.data || !Array.isArray(data.data.data.Combo)) {
        throw new Error("Invalid data format - expected structure with success, data, and Combo array");
      }

      const operator = data.data.Operator;
      const txid = data.data.txid;
      const comboData = data.data.data.Combo;

      const documentsToInsert: IDthData[] = [];

      for (const combo of comboData) {
        const languageDocument: any = {
          data: {
            status: data.data.status,
            Operator: operator,
            message: data.data.message,
            data: {
              Combo: [combo],
            },
            txid: txid,
          },
        };
        documentsToInsert.push(languageDocument);
      }

      const result = await DthDataModel.insertMany(documentsToInsert, { ordered: false });

      return {
        message: "Bulk data stored successfully",
        operator: operator,
        txid: txid,
        languagesInserted: documentsToInsert.map((doc) => doc.data.data.Combo[0].Language),
        count: result.length,
      };
    } catch (error) {
      console.error("Error in bulkCreate:", error);
      throw new Error(`Failed to store bulk data: ${error}`);
    }
  }

  async deleteMany(operators: string[]) {
    try {
      const deleteData = await DthDataModel.deleteMany({
        "data.Operator": { $in: operators },
      });
      return deleteData;
    } catch (error) {
      throw error;
    }
  }

  async getFetchDataBasedOperator(operator: string) {
    try {
      if (!operator) {
        throw new Error("Operator parameter is required");
      }

      let normalizedOperator = operator.replace(/\s+/g, "").toLowerCase();
      let regexPattern = normalizedOperator.split("").join("\\s*");
      let plansDth: any;
      if (/videocon/i.test(operator)) {
        plansDth = await DthDataModel.find({
          $or: [
            { "data.Operator": { $regex: regexPattern, $options: "i" } },
            { "data.Operator": { $regex: "videocon", $options: "i" } },
          ],
        })
          .select("-__v")
          .lean();
      } else {
        plansDth = await DthDataModel.find({
          "data.Operator": { $regex: regexPattern, $options: "i" },
        })
          .select("-__v")
          .lean();
      }

      const filteredPlans = plansDth.map(({ ...rest }) => rest);

      return filteredPlans;
    } catch (error: any) {
      console.error({ error: "Failed to fetch plans", details: error.message });
      throw new Error("Failed to fetch plans");
    }
  }
}
