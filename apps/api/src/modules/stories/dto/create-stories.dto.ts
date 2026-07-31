import { IsString } from "class-validator";

export class CreateStoriesDto {
  @IsString()
  name!: string;
}
