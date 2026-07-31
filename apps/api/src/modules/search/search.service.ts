import { Injectable } from "@nestjs/common";
import { SearchRepository } from "./repositories/search.repository";

@Injectable()
export class SearchService {
  constructor(private readonly repository: SearchRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
