import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { Property, IProperty } from "../models/property.model";
import { HttpError } from "@aathiraa/common/dist/middlewares/error.middleware";

export class PropertyRepository extends Repository<IProperty> {
  constructor() {
    super(Property, [
      { path: "state", select: "-__v -createdAt -updatedAt" },
      { path: "district", select: "-__v" },
    ]);
  }

  async propertyCount() {
    try {
      const propertyCount: any = await Property.countDocuments();
      return propertyCount;
    } catch (error: any) {
      throw new HttpError("database error", error);
    }
  }

  async adminPropertyCount(id: string) {
    try {
      const propertyCount: any = await Property.countDocuments({ user_id: id });
      return propertyCount;
    } catch (error: any) {
      throw new HttpError("database error", error);
    }
  }
  async rentProperty(id: string | undefined) {
    try {
      let propertyCount: any;
      if (id) {
        propertyCount = await Property.countDocuments({ user_id: id, lookingTo: "rent" });
      } else {
        propertyCount = await Property.countDocuments({ lookingTo: "rent" });
      }
      return propertyCount;
    } catch (error: any) {
      throw new HttpError("database error", error);
    }
  }

  async leaseProperty(id: string | undefined) {
    try {
      let propertyCount: any;
      if (id) {
        propertyCount = await Property.countDocuments({ user_id: id, lookingTo: "lease" });
      } else {
        propertyCount = await Property.countDocuments({ lookingTo: "lease" });
      }
      return propertyCount;
    } catch (error: any) {
      throw new HttpError("database error", error);
    }
  }

  async approvedProperty(id: string | undefined) {
    try {
      let propertyCount: any;
      if (id) {
        propertyCount = await Property.countDocuments({ user_id: id, status: "approved" });
      } else {
        propertyCount = await Property.countDocuments({ status: "approved" });
      }
      return propertyCount;
    } catch (error: any) {
      throw new HttpError("database error", error);
    }
  }
}
