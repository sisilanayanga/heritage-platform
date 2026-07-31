import { IsString } from "class-validator";

export class CreateRelationshipsDto {
  @IsString()
  name!: string;
}
