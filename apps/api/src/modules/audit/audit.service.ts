import { Injectable } from "@nestjs/common";
import { AuditRepository } from "./repositories/audit.repository";

@Injectable()
export class AuditService {
  constructor(private readonly repository: AuditRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
