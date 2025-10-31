import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { Role, IRole } from "../models/role.model";

export class RoleRepository extends Repository<IRole> {
  constructor() {
    super(Role, []);
  }
}
