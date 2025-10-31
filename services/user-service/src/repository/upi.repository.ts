import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IUPITransaction, UPITransactionModel } from "../models/upiorder.model";

export class UpiRepository extends Repository<IUPITransaction> {
  constructor() {
    super(UPITransactionModel, []);
  }
}
