import { Module } from "@nestjs/common";
import { PeopleController } from "./people.controller";
import { PeopleService } from "./people.service";
import { PeopleRepository } from "./repositories/people.repository";
import { FamilyTreeService } from "./services/family-tree.service";
import { RelationshipsService } from "../relationships/relationships.service";
import { RelationshipsRepository } from "../relationships/repositories/relationships.repository";

@Module({
  controllers: [PeopleController],
  providers: [RelationshipsRepository,PeopleService, RelationshipsService, PeopleRepository, FamilyTreeService],
  exports: [PeopleService]
})
export class PeopleModule {}
