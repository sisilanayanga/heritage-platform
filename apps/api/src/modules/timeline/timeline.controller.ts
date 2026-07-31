import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { TimelineService } from "./timeline.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("timeline")
@UseGuards(JwtAuthGuard, TenantGuard)
export class TimelineController {
  constructor(private readonly service: TimelineService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
