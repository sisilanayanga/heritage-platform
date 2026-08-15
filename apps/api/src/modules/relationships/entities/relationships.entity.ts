export class RelationshipsEntity {
  id!: string;
  tenantId!: string;
  kind!: string;
  fromPersonId!: string;
  toPersonId!: string;
  createdAt!: Date;
  updatedAt!: Date;
}
