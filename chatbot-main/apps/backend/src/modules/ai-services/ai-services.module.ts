import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { AiServicesController } from './ai-services.controller';
import { AiServicesService } from './ai-services.service';
import { Bot, BotSchema } from '../bot/entities/bot.entity';
import { Thread, ThreadSchema } from '../thread/entities/thread.entity';
import { LiteLLMService } from './providers/litellm.service';
import { SettingsModule } from '../settings/settings.module';
import { ToolCallIntegrationModule } from '../tool_call_integration/tool-call-integration.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Bot.name, schema: BotSchema },
      { name: Thread.name, schema: ThreadSchema },
    ]),
    SettingsModule,
    ToolCallIntegrationModule,
  ],
  controllers: [AiServicesController],
  providers: [AiServicesService, LiteLLMService],
  exports: [AiServicesService],
})
export class AiServicesModule {}
