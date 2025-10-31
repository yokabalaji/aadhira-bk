import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { Admin, IAdmin } from "../models/admin.model";

export class AdminRepository extends Repository<IAdmin> {
  constructor() {
    super(Admin, [{ path: "role", select: "-__v" }]);
  }

  async adminCount() {
    try {
      const adminCount = await Admin.countDocuments();
      return adminCount;
    } catch (error:any) {
      throw new Error(`Failed to count admins: ${error.message}`);
    }
  }
}
