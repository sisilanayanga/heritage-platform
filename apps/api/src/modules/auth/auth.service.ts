import {
  Injectable,
  BadRequestException,
  ConflictException,
  UnauthorizedException,
} from "@nestjs/common";
import { PrismaService } from "../../core/prisma/prisma.service";
import { Auth0Service } from "./services/auth0.service";
import { JwtService, JwtPayload } from "./services/jwt.service";
import {
  Auth0CallbackDto,
  RegisterTenantDto,
  JoinTenantDto,
  CreateInviteDto,
} from "./dto/create-auth.dto";
import { generateInviteCode, addDays } from "./utils/invite.utils";

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private auth0Service: Auth0Service,
    private jwtService: JwtService,
  ) {}

  async login(dto: Auth0CallbackDto, redirectUri: string) {
    // 1. Exchange Auth0 code for access token
    const tokens = await this.auth0Service.exchangeCodeForTokens(
      dto.code,
      redirectUri,
    );

    // 2. Get user info from Auth0
    const auth0User = await this.auth0Service.getUserInfo(tokens.access_token);

    // 3. Find or create user in database
    let user = await this.prisma.user.findUnique({
      where: { email: auth0User.email },
      include: { tenant: true },
    });

    if (!user) {
      // User doesn't exist - they need to register or join via invite
      throw new UnauthorizedException(
        "User not found. Please register or use an invite code.",
      );
    }

    // 4. Generate JWT with tenant claim
    const jwt = this.jwtService.generateToken({
      sub: user.id,
      email: user.email,
      name: user.name,
      tenantId: user.tenantId,
      role: user.role,
    });

    return {
      jwt,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        tenantId: user.tenantId,
        role: user.role,
        tenant: user.tenant,
      },
    };
  }

  async registerTenant(dto: RegisterTenantDto) {
    // 1. Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException("User already exists");
    }

    // 2. Create new tenant
    const tenant = await this.prisma.tenant.create({
      data: { name: dto.tenantName },
    });

    // 3. Create user as admin of tenant
    const user = await this.prisma.user.create({
      data: {
        id: `auth0_${Date.now()}_${Math.random()}`, // Temporary ID - will be updated from Auth0
        email: dto.email,
        name: dto.name,
        tenantId: tenant.id,
        role: "admin",
      },
    });

    return {
      user,
      tenant,
      message:
        "Tenant created successfully. Complete Auth0 registration to activate account.",
    };
  }

  async joinTenant(dto: JoinTenantDto) {
    // 1. Validate invite code
    const invite = await this.prisma.invite.findUnique({
      where: { code: dto.inviteCode },
    });

    if (!invite) {
      throw new BadRequestException("Invalid invite code");
    }

    if (invite.expiresAt < new Date()) {
      throw new BadRequestException("Invite code has expired");
    }

    // 2. Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException("User already exists");
    }

    // 3. Create user with tenant from invite
    const user = await this.prisma.user.create({
      data: {
        id: `auth0_${Date.now()}_${Math.random()}`, // Temporary ID
        email: dto.email,
        name: dto.name,
        tenantId: invite.tenantId,
        role: invite.role,
      },
    });

    // 4. Delete the used invite
    await this.prisma.invite.delete({
      where: { code: dto.inviteCode },
    });

    return {
      user,
      tenantId: invite.tenantId,
      message: "Successfully joined tenant. Complete Auth0 registration to activate.",
    };
  }

  async createInvite(tenantId: string, dto: CreateInviteDto) {
    // Verify tenant exists
    const tenant = await this.prisma.tenant.findUnique({
      where: { id: tenantId },
    });

    if (!tenant) {
      throw new BadRequestException("Tenant not found");
    }

    // Check if user already exists
    const existingUser = await this.prisma.user.findUnique({
      where: { email: dto.email },
    });

    if (existingUser) {
      throw new ConflictException("User already exists");
    }

    // Create invite
    const invite = await this.prisma.invite.create({
      data: {
        code: generateInviteCode(),
        email: dto.email,
        tenantId,
        role: dto.role || "member",
        expiresAt: addDays(new Date(), 7), // 7 days
      },
    });

    return {
      invite,
      message: "Invite created. Share the invite code with the user.",
    };
  }

  async verifyToken(token: string): Promise<JwtPayload> {
    return this.jwtService.verifyToken(token);
  }

  async updateUserFromAuth0(email: string, auth0Id: string) {
    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new BadRequestException("User not found");
    }

    // Update user ID from Auth0
    return this.prisma.user.update({
      where: { id: user.id },
      data: { id: auth0Id },
    });
  }

  async list(tenantId: string) {
    return this.prisma.user.findMany({
      where: { tenantId },
    });
  }
}


