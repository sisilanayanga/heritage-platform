import { Module } from "@nestjs/common";
import { PassportModule } from "@nestjs/passport";
import { JwtStrategy } from "../../core/auth/jwt.strategy";
import { AuthController } from "./auth.controller";
import { AuthService } from "./auth.service";
import { AuthRepository } from "./repositories/auth.repository";
import { Auth0Service } from "./services/auth0.service";
import { Auth0ManagementService } from "./services/auth0-management.service";
import { JwtService } from "./services/jwt.service";

@Module({
  imports: [PassportModule.register({ defaultStrategy: "jwt" })],
  controllers: [AuthController],
  providers: [AuthService, AuthRepository, JwtStrategy, Auth0Service, Auth0ManagementService, JwtService],
  exports: [AuthService, JwtService]
})
export class AuthModule {}
