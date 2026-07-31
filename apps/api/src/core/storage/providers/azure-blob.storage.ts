import { Injectable } from "@nestjs/common";
import { StorageProvider } from "../storage.types";

@Injectable()
export class AzureBlobStorage implements StorageProvider {
  async uploadObject(key: string, _body: Buffer, _contentType?: string): Promise<string> {
    return key;
  }

  async deleteObject(_key: string): Promise<void> {
    return;
  }

  async getSignedUrl(key: string): Promise<string> {
    return key;
  }
}
