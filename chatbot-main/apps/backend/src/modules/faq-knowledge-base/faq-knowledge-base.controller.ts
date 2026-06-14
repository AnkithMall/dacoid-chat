import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  UseGuards,
} from '@nestjs/common';
import { FaqKnowledgeBaseService } from './faq-knowledge-base.service';
import { AuthGuard } from '../auth/auth.guard';
import { CreateFaqDto } from './dto/create-faq.dto';

@Controller('faq-knowledge-base')
export class FaqKnowledgeBaseController {
  constructor(
    private readonly faqKnowledgeBaseService: FaqKnowledgeBaseService
  ) {}

  // Get all FAQs By asst_id
  @Get(':asst_id')
  @UseGuards(AuthGuard)
  async getFaqKnowledgeBase(@Param('asst_id') asst_id: string) {
    return await this.faqKnowledgeBaseService.getFaqKnowledgeBase(asst_id);
  }

  // Get specific FAQ
  @Get(':faqId')
  @UseGuards(AuthGuard)
  async getFaqKnowledgeBaseById(@Param('faqId') faqId: string) {
    return await this.faqKnowledgeBaseService.getFaqKnowledgeBaseById(faqId);
  }

  // Create Question (FAQ)
  @Post()
  @UseGuards(AuthGuard)
  async createFaqKnowledgeBase(@Body() createFaqDto: CreateFaqDto) {
    return await this.faqKnowledgeBaseService.createFaqKnowledgeBase(
      createFaqDto
    );
  }

  // Update Question (FAQ)
  @Patch(':faqId')
  @UseGuards(AuthGuard)
  async updateFaqKnowledgeBase(
    @Body() updateFaqDto: CreateFaqDto,
    @Param('faqId') faqId: string
  ) {
    return await this.faqKnowledgeBaseService.updateFaqKnowledgeBase(
      updateFaqDto,
      faqId
    );
  }

  // Delete Question (FAQ)
  @Delete(':faqId')
  @UseGuards(AuthGuard)
  async deleteFaqKnowledgeBase(@Param('faqId') faqId: string) {
    return await this.faqKnowledgeBaseService.deleteFaqKnowledgeBase(faqId);
  }
}
