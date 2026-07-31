import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { EventsService } from "./events.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("events")
@UseGuards(JwtAuthGuard, TenantGuard)
export class EventsController {
  constructor(private readonly service: EventsService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
