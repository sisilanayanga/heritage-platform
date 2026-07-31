import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { SearchService } from "./search.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("search")
@UseGuards(JwtAuthGuard, TenantGuard)
export class SearchController {
  constructor(private readonly service: SearchService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
