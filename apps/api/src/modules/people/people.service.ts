import { Injectable } from "@nestjs/common";
import { PeopleRepository } from "./repositories/people.repository";

@Injectable()
export class PeopleService {
  constructor(private readonly repository: PeopleRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
