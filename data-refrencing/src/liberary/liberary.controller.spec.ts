import { Test, TestingModule } from '@nestjs/testing';
import { LiberaryController } from './liberary.controller';

describe('LiberaryController', () => {
  let controller: LiberaryController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [LiberaryController],
    }).compile();

    controller = module.get<LiberaryController>(LiberaryController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
