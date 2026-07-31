import { Test, TestingModule } from "@nestjs/testing";
import { TenantsService } from "./tenants.service";
import { TenantsRepository } from "./repositories/tenants.repository";

describe("TenantsService", () => {
  let service: TenantsService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TenantsService,
        {
          provide: TenantsRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<TenantsService>(TenantsService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
