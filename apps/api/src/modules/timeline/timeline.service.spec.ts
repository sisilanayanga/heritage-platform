import { Test, TestingModule } from "@nestjs/testing";
import { TimelineService } from "./timeline.service";
import { TimelineRepository } from "./repositories/timeline.repository";

describe("TimelineService", () => {
  let service: TimelineService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TimelineService,
        {
          provide: TimelineRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<TimelineService>(TimelineService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
