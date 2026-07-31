import { Controller, Get, UseGuards, Req } from "@nestjs/common";
import { PeopleService } from "./people.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";

@Controller("people")
@UseGuards(JwtAuthGuard, TenantGuard)
export class PeopleController {
  constructor(private readonly service: PeopleService) {}

  @Get()
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}
