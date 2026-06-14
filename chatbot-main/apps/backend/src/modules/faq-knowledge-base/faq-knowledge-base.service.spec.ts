import { Test, TestingModule } from '@nestjs/testing';
import { FaqKnowledgeBaseService } from './faq-knowledge-base.service';

describe('FaqKnowledgeBaseService', () => {
  let service: FaqKnowledgeBaseService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [FaqKnowledgeBaseService],
    }).compile();

    service = module.get<FaqKnowledgeBaseService>(FaqKnowledgeBaseService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
