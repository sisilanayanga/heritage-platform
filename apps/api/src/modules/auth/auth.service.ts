import { Injectable } from "@nestjs/common";
import { AuthRepository } from "./repositories/auth.repository";

@Injectable()
export class AuthService {
  constructor(private readonly repository: AuthRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
