import { Injectable } from "@nestjs/common";
import { RelationshipsRepository } from "./repositories/relationships.repository";
import { CreateRelationshipsDto } from "./dto/create-relationships.dto";

@Injectable()
export class RelationshipsService {
  constructor(private readonly repository: RelationshipsRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }

  async getById(tenantId: string, id: string) {
    return this.repository.findById(tenantId, id);
  }

  async create(tenantId: string, data: CreateRelationshipsDto) {
    return this.repository.create(tenantId, data);
  }

  async update(
    tenantId: string,
    id: string,
    data: Partial<CreateRelationshipsDto>,
  ) {
    return this.repository.update(tenantId, id, data);
  }

  async delete(tenantId: string, id: string) {
    return this.repository.delete(tenantId, id);
  }

  async findByPersonAndKind(tenantId: string, personId: string, kind: string) {
    return this.repository.findByPersonAndKind(tenantId, personId, kind);
  }
}
