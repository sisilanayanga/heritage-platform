import { Test, TestingModule } from "@nestjs/testing";
import { RelationshipsRepository } from "./relationships.repository";
import { PrismaService } from "../../../core/prisma/prisma.service";
import { RelationshipKind } from "../dto/create-relationships.dto";

describe("RelationshipsRepository", () => {
  let repository: RelationshipsRepository;
  let prisma: PrismaService;

  const mockRelationship = {
    id: "rel-1",
    tenantId: "tenant-1",
    kind: RelationshipKind.PARENT,
    fromPersonId: "person-1",
    toPersonId: "person-2",
    createdAt: new Date(),
    updatedAt: new Date(),
    fromPerson: { id: "person-1", tenantId: "tenant-1", name: "John" },
    toPerson: { id: "person-2", tenantId: "tenant-1", name: "Jane" },
  };

  beforeEach(async () => {
    const mockPrismaService = {
      relationship: {
        findMany: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RelationshipsRepository,
        {
          provide: PrismaService,
          useValue: mockPrismaService,
        },
      ],
    }).compile();

    repository = module.get<RelationshipsRepository>(RelationshipsRepository);
    prisma = module.get<PrismaService>(PrismaService);
  });

  describe("findAll", () => {
    it("should return all relationships for a tenant", async () => {
      const relationships = [mockRelationship];
      jest.spyOn(prisma.relationship, "findMany").mockResolvedValue(relationships);

      const result = await repository.findAll("tenant-1");

      expect(result).toEqual(relationships);
      expect(prisma.relationship.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { tenantId: "tenant-1" },
        }),
      );
    });
  });

  describe("findById", () => {
    it("should return relationship by id", async () => {
      jest.spyOn(prisma.relationship, "findFirst").mockResolvedValue(mockRelationship);

      const result = await repository.findById("tenant-1", "rel-1");

      expect(result).toEqual(mockRelationship);
      expect(prisma.relationship.findFirst).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "rel-1", tenantId: "tenant-1" },
        }),
      );
    });
  });

  describe("create", () => {
    it("should create a relationship", async () => {
      jest.spyOn(prisma.relationship, "create").mockResolvedValue(mockRelationship);

      const dto = {
        fromPersonId: "person-1",
        toPersonId: "person-2",
        kind: RelationshipKind.PARENT,
      };

      const result = await repository.create("tenant-1", dto);

      expect(result).toEqual(mockRelationship);
      expect(prisma.relationship.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: {
            tenantId: "tenant-1",
            ...dto,
          },
        }),
      );
    });
  });

  describe("update", () => {
    it("should update a relationship", async () => {
      jest.spyOn(prisma.relationship, "update").mockResolvedValue(mockRelationship);

      const updateData = { kind: RelationshipKind.SPOUSE };

      const result = await repository.update("tenant-1", "rel-1", updateData);

      expect(result).toEqual(mockRelationship);
      expect(prisma.relationship.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: "rel-1" },
          data: updateData,
        }),
      );
    });
  });

  describe("delete", () => {
    it("should delete a relationship", async () => {
      jest.spyOn(prisma.relationship, "delete").mockResolvedValue(mockRelationship);

      const result = await repository.delete("tenant-1", "rel-1");

      expect(result).toEqual(mockRelationship);
      expect(prisma.relationship.delete).toHaveBeenCalledWith({
        where: { id: "rel-1" },
      });
    });
  });

  describe("findByPersonAndKind", () => {
    it("should find relationships for a person and kind", async () => {
      const relationships = [mockRelationship];
      jest.spyOn(prisma.relationship, "findMany").mockResolvedValue(relationships);

      const result = await repository.findByPersonAndKind(
        "tenant-1",
        "person-1",
        RelationshipKind.PARENT,
      );

      expect(result).toEqual(relationships);
      expect(prisma.relationship.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            tenantId: "tenant-1",
            OR: expect.any(Array),
          },
        }),
      );
    });
  });
});
