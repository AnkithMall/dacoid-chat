import { Test, TestingModule } from '@nestjs/testing';
import { AiServicesController } from './ai-services.controller';

describe('AiServicesController', () => {
  let controller: AiServicesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AiServicesController],
    }).compile();

    controller = module.get<AiServicesController>(AiServicesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
