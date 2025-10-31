import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { Contact, IContact } from "../models/contact.model";

export class ContactRepository extends Repository<IContact> {
  constructor() {
    super(Contact, []);
  }
}
