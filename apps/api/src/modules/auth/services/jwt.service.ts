import { Injectable } from "@nestjs/common";
import * as jwt from "jsonwebtoken";
import { jwtConstants } from "../constants";

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  tenantId: string;
  role: string;
}

@Injectable()
export class JwtService {
  private secret = jwtConstants.JWT_SECRET || "your-secret-key-change-in-production";
  private expiresIn = "7d";

  generateToken(payload: JwtPayload): string {
    return jwt.sign(payload, this.secret, {
      expiresIn: this.expiresIn,
    } as jwt.SignOptions);
  }

  verifyToken(token: string): JwtPayload {
    return jwt.verify(token, this.secret, {
      algorithms: ["HS256"],
    }) as JwtPayload;
  }
}
