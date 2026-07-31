import { Injectable } from "@nestjs/common";
import { AiRepository } from "./repositories/ai.repository";

@Injectable()
export class AiService {
  constructor(private readonly repository: AiRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
