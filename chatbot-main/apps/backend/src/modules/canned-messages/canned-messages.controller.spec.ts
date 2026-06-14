import { Test, TestingModule } from '@nestjs/testing';
import { CannedMessagesController } from './canned-messages.controller';
import { CannedMessagesService } from './canned-messages.service';

describe('CannedMessagesController', () => {
  let controller: CannedMessagesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CannedMessagesController],
      providers: [CannedMessagesService],
    }).compile();

    controller = module.get<CannedMessagesController>(CannedMessagesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
