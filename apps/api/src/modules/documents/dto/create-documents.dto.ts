import { IsString } from "class-validator";

export class CreateDocumentsDto {
  @IsString()
  name!: string;
}
