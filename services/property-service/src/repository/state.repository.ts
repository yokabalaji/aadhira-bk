import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IState, StateLocation } from "../models/location.model";

export class StateRepository extends Repository<IState> {
  constructor() {
    super(StateLocation);
  }

  async bulkCreate(data: {}[] = []) {
    return await StateLocation.insertMany(data);
  }
}
