import { Test, TestingModule } from '@nestjs/testing';
import { CannedMessagesService } from './canned-messages.service';

describe('CannedMessagesService', () => {
  let service: CannedMessagesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [CannedMessagesService],
    }).compile();

    service = module.get<CannedMessagesService>(CannedMessagesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
