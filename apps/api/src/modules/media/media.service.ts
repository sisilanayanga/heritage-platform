import { Injectable } from "@nestjs/common";
import { MediaRepository } from "./repositories/media.repository";

@Injectable()
export class MediaService {
  constructor(private readonly repository: MediaRepository) {}

  async list(tenantId: string) {
    return this.repository.findAll(tenantId);
  }
}
