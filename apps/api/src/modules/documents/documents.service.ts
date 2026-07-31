import { Injectable } from "@nestjs/common";
import { DocumentsRepository } from "./repositories/documents.repository";

@Injectable()
export class DocumentsService {
  constructor(private readonly repository: DocumentsRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
