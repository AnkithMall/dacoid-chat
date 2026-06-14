import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { BotSettingsService } from './bot-settings.service';
import { BotSettingsController } from './bot-settings.controller';
import { BotSettings,BotSettingsSchema } from './entities/bot-setting.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: BotSettings.name, schema: BotSettingsSchema }]),
    AuthModule
  ],
  controllers: [BotSettingsController],
  providers: [BotSettingsService],
})
export class BotSettingsModule {}
