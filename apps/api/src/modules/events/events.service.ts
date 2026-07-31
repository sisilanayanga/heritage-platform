import { Injectable } from "@nestjs/common";
import { EventsRepository } from "./repositories/events.repository";

@Injectable()
export class EventsService {
  constructor(private readonly repository: EventsRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
