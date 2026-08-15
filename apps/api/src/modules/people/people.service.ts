import { Injectable } from "@nestjs/common";
import { PeopleRepository } from "./repositories/people.repository";
import { FamilyTreeService } from "./services/family-tree.service";
import { CreatePeopleDto } from "./dto/create-people.dto";

@Injectable()
export class PeopleService {
  constructor(
    private readonly repository: PeopleRepository,
    private readonly familyTreeService: FamilyTreeService,
  ) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }

  async getById(tenantId: string, id: string) {
    return this.repository.findById(tenantId, id);
  }

  async create(tenantId: string, data: CreatePeopleDto) {
    return this.repository.create(tenantId, data);
  }

  async update(tenantId: string, id: string, data: Partial<CreatePeopleDto>) {
    return this.repository.update(tenantId, id, data);
  }

  async delete(tenantId: string, id: string) {
    return this.repository.delete(tenantId, id);
  }

  async getFamilyTree(tenantId: string, personId: string) {
    return this.familyTreeService.getFamilyTree(tenantId, personId);
  }

  async getDescendants(tenantId: string, personId: string) {
    return this.familyTreeService.getDescendants(tenantId, personId);
  }

  async getAncestors(tenantId: string, personId: string) {
    return this.familyTreeService.getAncestors(tenantId, personId);
  }

  async getRootPersons(tenantId: string) {
    return this.familyTreeService.getRootPersons(tenantId);
  }
}
