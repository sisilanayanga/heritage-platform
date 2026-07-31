import { Injectable } from "@nestjs/common";

@Injectable()
export class TimelineRepository {
  async findAll(tenantId: string): Promise<Array<Record<string, string>>> {
    return [{ tenantId }];
  }
}
