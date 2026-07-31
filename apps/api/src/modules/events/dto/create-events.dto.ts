import { IsString } from "class-validator";

export class CreateEventsDto {
  @IsString()
  name!: string;
}
