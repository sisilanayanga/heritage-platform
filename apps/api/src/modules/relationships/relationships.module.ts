import { Module } from "@nestjs/common";
import { RelationshipsController } from "./relationships.controller";
import { RelationshipsService } from "./relationships.service";
import { RelationshipsRepository } from "./repositories/relationships.repository";

@Module({
  controllers: [RelationshipsController],
  providers: [RelationshipsService, RelationshipsRepository],
  exports: [RelationshipsService]
})
export class RelationshipsModule {}
