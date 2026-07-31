import { Injectable } from "@nestjs/common";
import { StoriesRepository } from "./repositories/stories.repository";

@Injectable()
export class StoriesService {
  constructor(private readonly repository: StoriesRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
