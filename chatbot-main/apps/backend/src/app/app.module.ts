import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller';
import { AppService } from './app.service';

import { BotModule } from '../modules/bot/bot.module';
import { ThreadModule } from '../modules/thread/thread.module';
import { MongooseModule } from '@nestjs/mongoose';
// import { AuthModule } from '../modules/auth/auth.module';
import { InviteMemberModule } from '../modules/invite_member/invite_member.module';
import { BotSettingsModule } from '../modules/bot-settings/bot-settings.module';
import { AccountSettingsModule } from '../modules/account-settings/account-settings.module';
import { SettingsModule } from '../modules/settings/settings.module';
import { CannedMessagesModule } from '../modules/canned-messages/canned-messages.module';
import { ScheduleModule } from '@nestjs/schedule';
import { ActionsModule } from '../modules/actions/actions.module';
import { LogsModule } from '../modules/logs/logs.module';
// import { StripeModule } from '../modules/stripe/stripe.module';
import { CreditsModule } from '../modules/credits/credits.module';
import { IntegrationModule } from '../modules/integration/integration.module';

import { BotDataModule } from '../modules/bot-data/bot-data.module';
import { NotesModule } from '../modules/notes/notes.module';
import { FaqKnowledgeBaseModule } from '../modules/faq-knowledge-base/faq-knowledge-base.module';
import { AiServicesModule } from '../modules/ai-services/ai-services.module';
import { WaitlistModule } from '../modules/waitlist/waitlist.module';
import { ReferralsModule } from '../modules/referrals/referrals.module';
import { FeedbackModule } from '../modules/feedback/feedback.module';
import { WebhookModule } from '../modules/webhook/webhook.module';
import { AdminModule } from '../modules/admin/admin.module';
import { ToolCallIntegrationModule } from '../modules/tool_call_integration/tool-call-integration.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true, // Allows environment variables to be available globally
    }),
    ScheduleModule.forRoot(),
    MongooseModule.forRoot(process.env.MONGODB_CONNECTION_STRING),
    BotModule,
    ThreadModule,
    InviteMemberModule,
    BotSettingsModule,
    AccountSettingsModule,
    SettingsModule,
    CannedMessagesModule,
    ActionsModule,
    BotDataModule,
    LogsModule,
    NotesModule,
    FaqKnowledgeBaseModule,
    AiServicesModule,
    // StripeModule,
    CreditsModule,
    WaitlistModule,
    IntegrationModule,
    ReferralsModule,
    FeedbackModule,
    WebhookModule,
    AdminModule,
    ToolCallIntegrationModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
