import { Test, TestingModule } from '@nestjs/testing';
import { FaqKnowledgeBaseController } from './faq-knowledge-base.controller';

describe('FaqKnowledgeBaseController', () => {
  let controller: FaqKnowledgeBaseController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [FaqKnowledgeBaseController],
    }).compile();

    controller = module.get<FaqKnowledgeBaseController>(FaqKnowledgeBaseController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
