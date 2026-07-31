import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { RelationshipsService } from "./relationships.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("relationships")
@UseGuards(JwtAuthGuard, TenantGuard)
export class RelationshipsController {
  constructor(private readonly service: RelationshipsService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
