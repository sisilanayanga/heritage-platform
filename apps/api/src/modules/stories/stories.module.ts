import { Module } from "@nestjs/common";
import { StoriesController } from "./stories.controller";
import { StoriesService } from "./stories.service";
import { StoriesRepository } from "./repositories/stories.repository";

@Module({
  controllers: [StoriesController],
  providers: [StoriesService, StoriesRepository],
  exports: [StoriesService]
})
export class StoriesModule {}
