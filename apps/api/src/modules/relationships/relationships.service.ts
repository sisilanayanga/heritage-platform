import { Injectable } from "@nestjs/common";
import { RelationshipsRepository } from "./repositories/relationships.repository";

@Injectable()
export class RelationshipsService {
  constructor(private readonly repository: RelationshipsRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
