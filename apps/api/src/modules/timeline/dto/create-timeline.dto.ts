import { IsString } from "class-validator";

export class CreateTimelineDto {
  @IsString()
  name!: string;
}
