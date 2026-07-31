import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("auth")
@UseGuards(JwtAuthGuard, TenantGuard)
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
