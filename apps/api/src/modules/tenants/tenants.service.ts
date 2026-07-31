import { Injectable } from "@nestjs/common";
import { TenantsRepository } from "./repositories/tenants.repository";

@Injectable()
export class TenantsService {
  constructor(private readonly repository: TenantsRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
