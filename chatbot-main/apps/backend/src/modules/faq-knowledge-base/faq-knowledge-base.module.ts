import { Module } from '@nestjs/common';
import { FaqKnowledgeBaseController } from './faq-knowledge-base.controller';
import { FaqKnowledgeBaseService } from './faq-knowledge-base.service';
import { MongooseModule } from '@nestjs/mongoose';
import { FaqKnowledgeBaseSchema } from './entity/faq-knowledge-base.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: 'FaqKnowledgeBase', schema: FaqKnowledgeBaseSchema },
    ]),
    AuthModule,
  ],
  controllers: [FaqKnowledgeBaseController],
  providers: [FaqKnowledgeBaseService],
  exports: [FaqKnowledgeBaseService],
})
export class FaqKnowledgeBaseModule {}
