import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { AiService } from "./ai.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("ai")
@UseGuards(JwtAuthGuard, TenantGuard)
export class AiController {
  constructor(private readonly service: AiService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
