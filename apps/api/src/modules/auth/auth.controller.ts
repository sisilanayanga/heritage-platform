import {
  Controller,
  Get,
  Post,
  UseGuards,
  Req,
  Body,
  HttpCode,
} from "@nestjs/common";
import { AuthService } from "./auth.service";
import { JwtAuthGuard } from "../../core/auth/jwt-auth.guard";
import { TenantGuard } from "../../core/tenancy/tenant.guard";
import {
  Auth0CallbackDto,
  RegisterTenantDto,
  JoinTenantDto,
  CreateInviteDto,
} from "./dto/create-auth.dto";

@Controller("auth")
export class AuthController {
  constructor(private readonly service: AuthService) {}

  @Post("login")
  @HttpCode(200)
  async login(
    @Body() dto: Auth0CallbackDto,
    @Req() request: { headers: Record<string, string> },
  ) {
    const redirectUri = request.headers["x-redirect-uri"] || "http://localhost:3000/callback";
    return this.service.login(dto, redirectUri);
  }

  @Post("register")
  async registerTenant(@Body() dto: RegisterTenantDto) {
    return this.service.registerTenant(dto);
  }

  @Post("join-tenant")
  async joinTenant(@Body() dto: JoinTenantDto) {
    return this.service.joinTenant(dto);
  }

  @Post("invites")
  @UseGuards(JwtAuthGuard, TenantGuard)
  async createInvite(
    @Req() request: { tenantId: string },
    @Body() dto: CreateInviteDto,
  ) {
    return this.service.createInvite(request.tenantId, dto);
  }

  @Get("me")
  @UseGuards(JwtAuthGuard, TenantGuard)
  getProfile(@Req() request: { user: any }) {
    return request.user;
  }

  @Get()
  @UseGuards(JwtAuthGuard, TenantGuard)
  list(@Req() request: { tenantId: string }) {
    return this.service.list(request.tenantId);
  }
}

