import { IsString } from "class-validator";

export class CreateNotificationsDto {
  @IsString()
  name!: string;
}
