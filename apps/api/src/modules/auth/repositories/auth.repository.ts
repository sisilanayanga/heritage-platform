import { Injectable } from "@nestjs/common";

@Injectable()
export class AuthRepository {
  async findAll(tenantId: string): Promise<Array<Record<string, string>>> {
    return [{ tenantId }];
  }
}
