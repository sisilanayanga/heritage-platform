import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../core/prisma/prisma.service";
import { CreateRelationshipsDto } from "../dto/create-relationships.dto";

@Injectable()
export class RelationshipsRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.relationship.findMany({
      where: { tenantId },
      include: {
        fromPerson: true,
        toPerson: true,
      },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(tenantId: string, id: string) {
    return this.prisma.relationship.findFirst({
      where: { id, tenantId },
      include: {
        fromPerson: true,
        toPerson: true,
      },
    });
  }

  async create(tenantId: string, data: CreateRelationshipsDto) {
    return this.prisma.relationship.create({
      data: {
        tenantId,
        fromPersonId: data.fromPersonId,
        toPersonId: data.toPersonId,
        kind: data.kind,
      },
      include: {
        fromPerson: true,
        toPerson: true,
      },
    });
  }

  async update(tenantId: string, id: string, data: Partial<CreateRelationshipsDto>) {
    return this.prisma.relationship.update({
      where: { id },
      data,
      include: {
        fromPerson: true,
        toPerson: true,
      },
    });
  }

  async delete(tenantId: string, id: string) {
    return this.prisma.relationship.delete({
      where: { id },
    });
  }

  async findByPersonAndKind(tenantId: string, personId: string, kind: string) {
    return this.prisma.relationship.findMany({
      where: {
        tenantId,
        OR: [
          { fromPersonId: personId, kind },
          { toPersonId: personId, kind },
        ],
      },
      include: {
        fromPerson: true,
        toPerson: true,
      },
    });
  }
}
