import { IsString, IsEmail, IsNotEmpty, MinLength, MaxLength } from "class-validator";

export class Auth0CallbackDto {
  @IsString()
  @IsNotEmpty()
  code!: string;

  @IsString()
  state?: string;
}

export class RegisterTenantDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  tenantName!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class JoinTenantDto {
  @IsEmail()
  email!: string;

  @IsString()
  @MinLength(1)
  @MaxLength(100)
  name!: string;

  @IsString()
  @IsNotEmpty()
  inviteCode!: string;

  @IsString()
  @MinLength(8)
  password!: string;
}

export class CreateInviteDto {
  @IsEmail()
  email!: string;

  @IsString()
  role: string = "member";
}
