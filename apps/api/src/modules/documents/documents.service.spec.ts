import { Test, TestingModule } from "@nestjs/testing";
import { DocumentsService } from "./documents.service";
import { DocumentsRepository } from "./repositories/documents.repository";

describe("DocumentsService", () => {
  let service: DocumentsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DocumentsService,
        {
          provide: DocumentsRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<DocumentsService>(DocumentsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
