import { Test, TestingModule } from "@nestjs/testing";
import { AuditService } from "./audit.service";
import { AuditRepository } from "./repositories/audit.repository";

describe("AuditService", () => {
  let service: AuditService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuditService,
        {
          provide: AuditRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<AuditService>(AuditService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
