import { Test, TestingModule } from "@nestjs/testing";
import { MediaService } from "./media.service";
import { MediaRepository } from "./repositories/media.repository";

describe("MediaService", () => {
  let service: MediaService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        MediaService,
        {
          provide: MediaRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<MediaService>(MediaService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
