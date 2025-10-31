import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { DistrictLocation, IDistrict } from "../models/location.model";

export class DistrictRepository extends Repository<IDistrict> {
  constructor() {
    super(DistrictLocation);
  }

  async bulkCreate(data: {}[] = []) {
    return await DistrictLocation.insertMany(data);
  }
}
