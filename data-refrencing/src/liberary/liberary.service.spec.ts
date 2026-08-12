import { Test, TestingModule } from '@nestjs/testing';
import { LiberaryService } from './liberary.service';

describe('LiberaryService', () => {
  let service: LiberaryService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [LiberaryService],
    }).compile();

    service = module.get<LiberaryService>(LiberaryService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
