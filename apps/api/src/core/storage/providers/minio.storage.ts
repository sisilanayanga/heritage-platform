import { Injectable } from "@nestjs/common";
import { S3Storage } from "./s3.storage";

@Injectable()
export class MinIOStorage extends S3Storage {}
