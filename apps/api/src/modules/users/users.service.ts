import { Injectable } from "@nestjs/common";
import { UsersRepository } from "./repositories/users.repository";

@Injectable()
export class UsersService {
  constructor(private readonly repository: UsersRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
