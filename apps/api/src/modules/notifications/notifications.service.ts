import { Injectable } from "@nestjs/common";
import { NotificationsRepository } from "./repositories/notifications.repository";

@Injectable()
export class NotificationsService {
  constructor(private readonly repository: NotificationsRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
