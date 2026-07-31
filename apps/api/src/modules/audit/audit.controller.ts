import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { AuditService } from "./audit.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("audit")
@UseGuards(JwtAuthGuard, TenantGuard)
export class AuditController {
  constructor(private readonly service: AuditService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
