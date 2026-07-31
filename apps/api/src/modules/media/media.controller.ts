import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { MediaService } from "./media.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("media")
@UseGuards(JwtAuthGuard, TenantGuard)
export class MediaController {
  constructor(private readonly service: MediaService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
