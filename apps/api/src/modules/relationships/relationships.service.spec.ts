import { Test, TestingModule } from "@nestjs/testing";
import { RelationshipsService } from "./relationships.service";
import { RelationshipsRepository } from "./repositories/relationships.repository";

describe("RelationshipsService", () => {
  let service: RelationshipsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RelationshipsService,
        {
          provide: RelationshipsRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<RelationshipsService>(RelationshipsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
