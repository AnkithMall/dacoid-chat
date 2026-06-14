import { Module } from '@nestjs/common';
import { ThreadService } from './thread.service';
import { ThreadController } from './thread.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Thread, ThreadSchema } from './entities/thread.entity';
import { Bot, BotSchema } from './entities/bot.entity';
import { Action, ActionSchema } from './entities/action.entity';
import {
  AccountSettings,
  AccountSettingsSchema,
} from '../settings/entities/setting.entity';
import { ChatGateway } from './chat.gateway';
import { AuthModule } from '../auth/auth.module';
import { SettingsModule } from '../settings/settings.module';
import { LogsModule } from '../logs/logs.module';
import { FaqKnowledgeBaseModule } from '../faq-knowledge-base/faq-knowledge-base.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Thread.name, schema: ThreadSchema },
      { name: AccountSettings.name, schema: AccountSettingsSchema },
      { name: Bot.name, schema: BotSchema },
      { name: Action.name, schema: ActionSchema },
    ]),
    AuthModule,
    SettingsModule,
    LogsModule,
    FaqKnowledgeBaseModule,
  ],
  controllers: [ThreadController],
  providers: [ThreadService, ChatGateway],
})
export class ThreadModule {}
