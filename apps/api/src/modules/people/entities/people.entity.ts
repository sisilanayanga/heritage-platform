export class PeopleEntity {
  id!: string;
  tenantId!: string;
  name!: string;
  firstName?: string;
  surname?: string;
  createdAt!: Date;
  updatedAt!: Date;
}
