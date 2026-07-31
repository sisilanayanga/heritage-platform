import { Injectable } from "@nestjs/common";

@Injectable()
export class DocumentsRepository {
  async findAll(tenantId: string): Promise<Array<Record<string, string>>> {
    return [{ tenantId }];
  }
}
