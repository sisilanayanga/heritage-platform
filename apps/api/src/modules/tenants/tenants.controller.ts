import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { TenantsService } from "./tenants.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("tenants")
@UseGuards(JwtAuthGuard, TenantGuard)
export class TenantsController {
  constructor(private readonly service: TenantsService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
