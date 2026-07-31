import { Injectable } from "@nestjs/common";

@Injectable()
export class EventsRepository {
  async findAll(tenantId: string): Promise<Array<Record<string, string>>> {
    return [{ tenantId }];
  }
}
