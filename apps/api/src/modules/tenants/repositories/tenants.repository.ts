import { Injectable } from "@nestjs/common";

@Injectable()
export class TenantsRepository {
  async findAll(tenantId: string): Promise<Array<Record<string, string>>> {
    return [{ tenantId }];
  }
}
