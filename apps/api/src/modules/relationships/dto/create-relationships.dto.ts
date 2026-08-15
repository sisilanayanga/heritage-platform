import { IsString, IsEnum } from "class-validator";

export enum RelationshipKind {
  PARENT = "parent",
  SPOUSE = "spouse",
  SIBLING = "sibling",
}

export class CreateRelationshipsDto {
  @IsString()
  fromPersonId!: string;

  @IsString()
  toPersonId!: string;

  @IsEnum(RelationshipKind)
  kind!: RelationshipKind;
}
