import { Test, TestingModule } from '@nestjs/testing';
import { BotDataService } from './bot-data.service';

describe('BotDataService', () => {
  let service: BotDataService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [BotDataService],
    }).compile();

    service = module.get<BotDataService>(BotDataService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
