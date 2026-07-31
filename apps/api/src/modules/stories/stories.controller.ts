import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { StoriesService } from "./stories.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("stories")
@UseGuards(JwtAuthGuard, TenantGuard)
export class StoriesController {
  constructor(private readonly service: StoriesService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
