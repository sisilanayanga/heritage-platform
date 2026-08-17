import { Injectable, BadRequestException } from "@nestjs/common";
import { PrismaService } from "../../../core/prisma/prisma.service";
import { RelationshipKind } from "../../relationships/dto/create-relationships.dto";

export interface PersonNode {
  id: string;
  tenantId: string;
  name: string;
  firstName?: string | null;
  surname?: string | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface FamilyTreeNode {
  person: PersonNode;
  spouse?: PersonNode;
  children?: FamilyTreeNode[];
  siblings?: PersonNode[];
  parents?: FamilyTreeNode[];
  generationLevel?: number;
}

@Injectable()
export class FamilyTreeService {
  constructor(private prisma: PrismaService) {}

  async getFamilyTree(
    tenantId: string,
    personId: string,
  ): Promise<FamilyTreeNode> {
    const person = await this.prisma.person.findFirst({
      where: { id: personId, tenantId },
    });

    if (!person) {
      throw new BadRequestException("Person not found");
    }

    return this.buildFullTree(tenantId, person);
  }

  async getDescendants(tenantId: string, personId: string): Promise<FamilyTreeNode> {
    const person = await this.prisma.person.findFirst({
      where: { id: personId, tenantId },
    });

    if (!person) {
      throw new BadRequestException("Person not found");
    }

    return this.buildDescendantTree(tenantId, person, 0);
  }

  async getAncestors(
    tenantId: string,
    personId: string,
  ): Promise<PersonNode[]> {
    const person = await this.prisma.person.findFirst({
      where: { id: personId, tenantId },
    });

    if (!person) {
      throw new BadRequestException("Person not found");
    }

    const ancestors: PersonNode[] = [];
    const visited = new Set<string>();

    const traverse = async (currentPersonId: string) => {
      if (visited.has(currentPersonId)) return;
      visited.add(currentPersonId);

      const relationships = await this.prisma.relationship.findMany({
        where: {
          tenantId,
          kind: RelationshipKind.PARENT,
          toPersonId: currentPersonId,
        },
        include: { fromPerson: true },
      });

      for (const rel of relationships) {
        ancestors.push(rel.fromPerson);
        await traverse(rel.fromPerson.id);
      }
    };

    await traverse(person.id);
    return ancestors;
  }

  async getRootPersons(tenantId: string): Promise<PersonNode[]> {
    const parentRelationships = await this.prisma.relationship.findMany({
      where: {
        tenantId,
        kind: RelationshipKind.PARENT,
      },
      select: { toPersonId: true },
      distinct: ["toPersonId"],
    });

    const peopleWithParents = new Set(
      parentRelationships.map((r) => r.toPersonId),
    );

    const allPeople = await this.prisma.person.findMany({
      where: { tenantId },
    });

    return allPeople.filter((p) => !peopleWithParents.has(p.id));
  }

  private async buildFullTree(
    tenantId: string,
    person: PersonNode,
    generationLevel = 0,
  ): Promise<FamilyTreeNode> {
    const spouse = await this.getSpouse(tenantId, person.id);
    const children = await this.getChildren(tenantId, person.id);
    const parents = await this.getParents(tenantId, person.id);
    const siblings = await this.getSiblings(tenantId, person.id);

    const childrenTrees = await Promise.all(
      children.map((child) =>
        this.buildDescendantTree(tenantId, child, generationLevel + 1),
      ),
    );

    const parentsTrees = await Promise.all(
      parents.map((parent) =>
        this.buildAncestorTree(tenantId, parent, generationLevel - 1),
      ),
    );

    return {
      person,
      spouse: spouse || undefined,
      children: childrenTrees.length > 0 ? childrenTrees : undefined,
      siblings: siblings.length > 0 ? siblings : undefined,
      parents: parentsTrees.length > 0 ? parentsTrees : undefined,
      generationLevel,
    };
  }

  private async buildDescendantTree(
    tenantId: string,
    person: PersonNode,
    generationLevel = 0,
  ): Promise<FamilyTreeNode> {
    const spouse = await this.getSpouse(tenantId, person.id);
    const children = await this.getChildren(tenantId, person.id);

    const childrenTrees = await Promise.all(
      children.map((child) =>
        this.buildDescendantTree(tenantId, child, generationLevel + 1),
      ),
    );

    return {
      person,
      spouse: spouse || undefined,
      children: childrenTrees.length > 0 ? childrenTrees : undefined,
      generationLevel,
    };
  }

  private async buildAncestorTree(
    tenantId: string,
    person: PersonNode,
    generationLevel = 0,
  ): Promise<FamilyTreeNode> {
    const spouse = await this.getSpouse(tenantId, person.id);
    const parents = await this.getParents(tenantId, person.id);

    const parentsTrees = await Promise.all(
      parents.map((parent) =>
        this.buildAncestorTree(tenantId, parent, generationLevel - 1),
      ),
    );

    return {
      person,
      spouse: spouse || undefined,
      parents: parentsTrees.length > 0 ? parentsTrees : undefined,
      generationLevel,
    };
  }

  private async getSpouse(tenantId: string, personId: string): Promise<PersonNode | null> {
    const relationship = await this.prisma.relationship.findFirst({
      where: {
        tenantId,
        kind: RelationshipKind.SPOUSE,
        OR: [
          { fromPersonId: personId },
          { toPersonId: personId },
        ],
      },
      include: {
        fromPerson: true,
        toPerson: true,
      },
    });

    if (!relationship) return null;

    return relationship.fromPersonId === personId
      ? relationship.toPerson
      : relationship.fromPerson;
  }

  private async getChildren(tenantId: string, personId: string): Promise<PersonNode[]> {
    const relationships = await this.prisma.relationship.findMany({
      where: {
        tenantId,
        kind: RelationshipKind.PARENT,
        fromPersonId: personId,
      },
      include: { toPerson: true },
    });

    return relationships.map((r) => r.toPerson);
  }

  private async getParents(tenantId: string, personId: string): Promise<PersonNode[]> {
    const relationships = await this.prisma.relationship.findMany({
      where: {
        tenantId,
        kind: RelationshipKind.PARENT,
        toPersonId: personId,
      },
      include: { fromPerson: true },
    });

    return relationships.map((r) => r.fromPerson);
  }

  private async getSiblings(tenantId: string, personId: string): Promise<PersonNode[]> {
    const siblingsRelationships = await this.prisma.relationship.findMany({
      where: {
        tenantId,
        kind: RelationshipKind.SIBLING,
        OR: [
          { fromPersonId: personId },
          { toPersonId: personId },
        ],
      },
      include: {
        fromPerson: true,
        toPerson: true,
      },
    });

    const siblingIds = new Set<string>();
    siblingsRelationships.forEach((r) => {
      if (r.fromPersonId === personId) {
        siblingIds.add(r.toPersonId);
      } else {
        siblingIds.add(r.fromPersonId);
      }
    });

    if (siblingIds.size === 0) return [];

    return this.prisma.person.findMany({
      where: {
        tenantId,
        id: { in: Array.from(siblingIds) },
      },
    });
  }
}
