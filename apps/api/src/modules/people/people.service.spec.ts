import { Test, TestingModule } from "@nestjs/testing";
import { PeopleService } from "./people.service";
import { PeopleRepository } from "./repositories/people.repository";

describe("PeopleService", () => {
  let service: PeopleService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        PeopleService,
        {
          provide: PeopleRepository,
          useValue: { findAll: jest.fn().mockResolvedValue([]) }
        }
      ]
    }).compile();

    service = module.get<PeopleService>(PeopleService);
  });

  it("should be defined", () => {
    expect(service).toBeDefined();
  });
});
