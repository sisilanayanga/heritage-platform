import { Injectable } from "@nestjs/common";
import { PrismaService } from "../../../core/prisma/prisma.service";
import { CreatePeopleDto } from "../dto/create-people.dto";

@Injectable()
export class PeopleRepository {
  constructor(private prisma: PrismaService) {}

  async findAll(tenantId: string) {
    return this.prisma.person.findMany({
      where: { tenantId },
      orderBy: { createdAt: "desc" },
    });
  }

  async findById(tenantId: string, id: string) {
    return this.prisma.person.findFirst({
      where: { id, tenantId },
      include: {
        asFromPerson: true,
        asToPerson: true,
      },
    });
  }

  async create(tenantId: string, data: CreatePeopleDto) {
    return this.prisma.person.create({
      data: {
        tenantId,
        name: data.name,
      },
    });
  }

  async update(tenantId: string, id: string, data: Partial<CreatePeopleDto>) {
    return this.prisma.person.update({
      where: { id },
      data,
      include: {
        asFromPerson: true,
        asToPerson: true,
      },
    });
  }

  async delete(tenantId: string, id: string) {
    return this.prisma.person.delete({
      where: { id },
    });
  }
}
