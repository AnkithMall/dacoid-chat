import { Test, TestingModule } from '@nestjs/testing';
import { BotDataController } from './bot-data.controller';

describe('BotDataController', () => {
  let controller: BotDataController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [BotDataController],
    }).compile();

    controller = module.get<BotDataController>(BotDataController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
