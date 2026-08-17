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
    const normalized = this.normalizePersonName(data);

    return this.prisma.person.create({
      data: {
        tenantId,
        name: normalized.name,
        firstName: normalized.firstName,
        surname: normalized.surname,
      },
    });
  }

  async update(tenantId: string, id: string, data: Partial<CreatePeopleDto>) {
    const normalized = this.normalizePersonName(data);

    return this.prisma.person.update({
      where: { id },
      data: {
        ...data,
        ...normalized,
      },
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

  private normalizePersonName(data: Partial<CreatePeopleDto>) {
    const providedName = (data.name ?? "").trim();
    const parsedNameParts = providedName ? providedName.split(/\s+/) : [];
    const firstName = (data.firstName ?? parsedNameParts[0] ?? "").trim();
    const surname = (data.surname ?? parsedNameParts.slice(1).join(" ")).trim();
    const name =
      providedName ||
      [firstName, surname].filter(Boolean).join(" ") ||
      "Unknown Person";

    return {
      name,
      firstName: firstName || undefined,
      surname: surname || undefined,
    };
  }
}
