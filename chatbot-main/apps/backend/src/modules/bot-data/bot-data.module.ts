import { Module } from '@nestjs/common';
import { BotDataService } from './bot-data.service';
import { BotDataController } from './bot-data.controller';
import { MongooseModule } from '@nestjs/mongoose';
// import { Bot, BotSchema } from './entities/bot.entity';
import { Bot, BotSchema } from '../bot/entities/bot.entity';
import { AuthModule } from '../auth/auth.module';
import { BotModule } from '../bot/bot.module';
import { AiServicesModule } from '../ai-services/ai-services.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Bot.name, schema: BotSchema }]),
    AuthModule,
    BotModule,
    AiServicesModule,
  ],
  providers: [BotDataService],
  controllers: [BotDataController],
})
export class BotDataModule {}
