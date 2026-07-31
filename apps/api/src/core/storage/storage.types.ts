export interface StorageProvider {
  uploadObject(key: string, body: Buffer, contentType?: string): Promise<string>;
  deleteObject(key: string): Promise<void>;
  getSignedUrl(key: string, expiresInSeconds?: number): Promise<string>;
}
