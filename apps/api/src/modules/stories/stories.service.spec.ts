import { Test, TestingModule } from "@nestjs/testing";
import { StoriesService } from "./stories.service";
import { StoriesRepository } from "./repositories/stories.repository";

describe("StoriesService", () => {
  let service: StoriesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        StoriesService,
        {
          provide: StoriesRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<StoriesService>(StoriesService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
