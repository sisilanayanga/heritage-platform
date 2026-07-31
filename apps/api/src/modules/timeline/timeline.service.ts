import { Injectable } from "@nestjs/common";
import { TimelineRepository } from "./repositories/timeline.repository";

@Injectable()
export class TimelineService {
  constructor(private readonly repository: TimelineRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
