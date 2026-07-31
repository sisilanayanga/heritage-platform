import { Global, Module } from "@nestjs/common";
import { PrismaService } from "./prisma/prisma.service";
import { StorageModule } from "./storage/storage.module";

@Global()
@Module({
  imports: [StorageModule],
  providers: [PrismaService],
  exports: [PrismaService, StorageModule]
})
export class CoreModule {}
