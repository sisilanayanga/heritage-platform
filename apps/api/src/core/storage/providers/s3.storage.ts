import { Injectable } from "@nestjs/common";
import { S3 } from "aws-sdk";
import { StorageProvider } from "../storage.types";

@Injectable()
export class S3Storage implements StorageProvider {
  private readonly s3: S3;
  private readonly bucket: string;

  constructor() {
    this.s3 = new S3({
      endpoint: process.env.S3_ENDPOINT,
      region: process.env.S3_REGION,
      credentials: {
        accessKeyId: process.env.S3_ACCESS_KEY ?? "",
        secretAccessKey: process.env.S3_SECRET_KEY ?? ""
      },
      s3ForcePathStyle: true
    });
    this.bucket = process.env.S3_BUCKET ?? "heritage";
  }

  async uploadObject(key: string, body: Buffer, contentType?: string): Promise<string> {
    await this.s3
      .putObject({ Bucket: this.bucket, Key: key, Body: body, ContentType: contentType })
      .promise();
    return key;
  }

  async deleteObject(key: string): Promise<void> {
    await this.s3.deleteObject({ Bucket: this.bucket, Key: key }).promise();
  }

  async getSignedUrl(key: string, expiresInSeconds = 300): Promise<string> {
    return this.s3.getSignedUrlPromise("getObject", {
      Bucket: this.bucket,
      Key: key,
      Expires: expiresInSeconds
    });
  }
}
