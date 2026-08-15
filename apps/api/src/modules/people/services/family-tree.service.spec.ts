import { Test, TestingModule } from "@nestjs/testing";
import { BadRequestException } from "@nestjs/common";
import { FamilyTreeService, FamilyTreeNode } from "./family-tree.service";
import { PrismaService } from "../../../core/prisma/prisma.service";
import { RelationshipKind } from "../../relationships/dto/create-relationships.dto";

describe("FamilyTreeService", () => {
  let service: FamilyTreeService;
  let prisma: PrismaService;

  const mockPerson = {
    id: "person-1",
    tenantId: "tenant-1",
    name: "John Doe",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPerson2 = {
    id: "person-2",
    tenantId: "tenant-1",
    name: "Jane Doe",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockPerson3 = {
    id: "person-3",
    tenantId: "tenant-1",
    name: "Child Doe",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  const mockRelationship = {
    id: "rel-1",
    tenantId: "tenant-1",
    kind: RelationshipKind.PARENT,
    fromPersonId: "person-1",
    toPersonId: "person-3",
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  beforeEach(async () => {
    const mockPrismaService = {
      person: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
      },
      relationship: {
        findFirst: jest.fn(),
        findMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        FamilyTreeService,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    service = module.get<FamilyTreeService>(FamilyTreeService);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe("getFamilyTree", () => {
    it("should return family tree for a valid person", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(mockPerson);
      jest.spyOn(prisma.relationship, "findFirst").mockResolvedValue(null);
      jest.spyOn(prisma.relationship, "findMany").mockResolvedValue([]);

      const result = await service.getFamilyTree("tenant-1", "person-1");

      expect(result).toBeDefined();
      expect(result.person).toEqual(mockPerson);
      expect(result.generationLevel).toBe(0);
    });

    it("should throw error if person not found", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(null);

      await expect(
        service.getFamilyTree("tenant-1", "invalid-id"),
      ).rejects.toThrow(BadRequestException);
    });

    it("should include children in family tree", async () => {
      const childRelationship = {
        ...mockRelationship,
        fromPerson: mockPerson,
        toPerson: mockPerson3,
      };

      jest.spyOn(prisma.person, "findFirst")
        .mockResolvedValueOnce(mockPerson)
        .mockResolvedValueOnce(mockPerson3);

      jest.spyOn(prisma.relationship, "findFirst").mockResolvedValue(null);

      jest
        .spyOn(prisma.relationship, "findMany")
        .mockResolvedValueOnce([]) // spouse
        .mockResolvedValueOnce([childRelationship]) // children
        .mockResolvedValueOnce([]) // parents
        .mockResolvedValueOnce([]) // siblings
        .mockResolvedValueOnce([]) // for child's spouse
        .mockResolvedValueOnce([]) // for child's children
        .mockResolvedValueOnce([]) // for child's parents
        .mockResolvedValueOnce([]); // for child's siblings

      const result = await service.getFamilyTree("tenant-1", "person-1");

      expect(result.children).toBeDefined();
      expect(result.children?.length).toBeGreaterThan(0);
    });
  });

  describe("getDescendants", () => {
    it("should return only descendants", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(mockPerson);
      jest.spyOn(prisma.relationship, "findFirst").mockResolvedValue(null);
      jest.spyOn(prisma.relationship, "findMany").mockResolvedValue([]);

      const result = await service.getDescendants("tenant-1", "person-1");

      expect(result).toBeDefined();
      expect(result.person).toEqual(mockPerson);
      expect(result.children).toBeUndefined();
    });

    it("should throw error if person not found", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(null);

      await expect(
        service.getDescendants("tenant-1", "invalid-id"),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("getAncestors", () => {
    it("should return only ancestors", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(mockPerson3);

      const parentRelationship = {
        ...mockRelationship,
        fromPerson: mockPerson,
        toPerson: mockPerson3,
      };

      jest
        .spyOn(prisma.relationship, "findMany")
        .mockResolvedValueOnce([]) // spouse
        .mockResolvedValueOnce([]) // children
        .mockResolvedValueOnce([parentRelationship]) // parents
        .mockResolvedValueOnce([]) // siblings
        .mockResolvedValueOnce([]) // for parent's spouse
        .mockResolvedValueOnce([]) // for parent's parents
        .mockResolvedValueOnce(null);

      jest.spyOn(prisma.relationship, "findFirst").mockResolvedValue(null);

      const result = await service.getAncestors("tenant-1", "person-3");

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
    });

    it("should throw error if person not found", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(null);

      await expect(
        service.getAncestors("tenant-1", "invalid-id"),
      ).rejects.toThrow(BadRequestException);
    });
  });

  describe("getRootPersons", () => {
    it("should return people with no parents", async () => {
      const personWithParent = {
        ...mockPerson3,
        id: "person-with-parent",
      };

      jest
        .spyOn(prisma.relationship, "findMany")
        .mockResolvedValueOnce([{ toPersonId: personWithParent.id }]); // parents

      jest
        .spyOn(prisma.person, "findMany")
        .mockResolvedValueOnce([mockPerson, mockPerson2, personWithParent]);

      const result = await service.getRootPersons("tenant-1");

      expect(result).toBeDefined();
      expect(Array.isArray(result)).toBe(true);
      expect(result.some((p) => p.id === personWithParent.id)).toBe(false);
    });

    it("should return all people if none have parents", async () => {
      jest.spyOn(prisma.relationship, "findMany").mockResolvedValue([]);

      jest
        .spyOn(prisma.person, "findMany")
        .mockResolvedValue([mockPerson, mockPerson2]);

      const result = await service.getRootPersons("tenant-1");

      expect(result).toBeDefined();
      expect(result.length).toBe(2);
    });
  });

  describe("Tenant isolation", () => {
    it("should filter results by tenantId", async () => {
      jest.spyOn(prisma.person, "findFirst").mockResolvedValue(null);

      await expect(
        service.getFamilyTree("different-tenant", "person-1"),
      ).rejects.toThrow();

      expect(prisma.person.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ tenantId: "different-tenant" }),
        }),
      );
    });
  });
});
