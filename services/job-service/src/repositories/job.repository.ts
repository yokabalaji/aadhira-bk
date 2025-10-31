import { Repository } from "@aathiraa/common/dist/utils/Repository";
import { IJob, Job } from "../models/job.model";

export class JobRepository extends Repository<IJob> {
  constructor() {
    super(Job, []);
  }

  async findAll(filter: any = {}) {
    return await Job.find(filter); // fetches all matching documents
  }
}
