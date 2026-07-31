import { Injectable } from "@nestjs/common";

@Injectable()
export class SearchRepository {
  async findAll(tenantId: string): Promise<Array<Record<string, string>>> {
    return [{ tenantId }];
  }
}
