import { Module } from "@nestjs/common";
import { STORAGE_PROVIDER_TOKEN } from "./storage.constants";
import { S3Storage } from "./providers/s3.storage";
import { AzureBlobStorage } from "./providers/azure-blob.storage";
import { MinIOStorage } from "./providers/minio.storage";

@Module({
  providers: [
    S3Storage,
    AzureBlobStorage,
    MinIOStorage,
    {
      provide: STORAGE_PROVIDER_TOKEN,
      inject: [S3Storage, AzureBlobStorage, MinIOStorage],
      useFactory: (s3: S3Storage, azure: AzureBlobStorage, minio: MinIOStorage) => {
        const provider = (process.env.STORAGE_PROVIDER ?? "s3").toLowerCase();
        if (provider === "azure") {
          return azure;
        }
        if (provider === "minio") {
          return minio;
        }
        return s3;
      }
    }
  ],
  exports: [STORAGE_PROVIDER_TOKEN]
})
export class StorageModule {}
