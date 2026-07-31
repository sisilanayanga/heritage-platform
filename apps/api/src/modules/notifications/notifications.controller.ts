import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { NotificationsService } from "./notifications.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("notifications")
@UseGuards(JwtAuthGuard, TenantGuard)
export class NotificationsController {
  constructor(private readonly service: NotificationsService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
