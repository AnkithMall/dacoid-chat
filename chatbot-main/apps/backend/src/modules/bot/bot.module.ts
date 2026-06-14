import { Module } from '@nestjs/common';
import { MulterModule } from '@nestjs/platform-express';
import { BotService } from './bot.service';
import { BotController } from './bot.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Bot, BotSchema } from './entities/bot.entity';
import { diskStorage } from 'multer';
import { extname } from 'path';
import { AuthModule } from '../auth/auth.module';
import { ChatGateway } from './chat.gateway';
import { Version, VersionSchema } from './entities/version.entity';
import { AccountSettings, AccountSettingsSchema } from './entities/setting.entity';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Bot.name, schema: BotSchema }]),
    MongooseModule.forFeature([{ name: Version.name, schema: VersionSchema }]),
    MongooseModule.forFeature([{ name: AccountSettings.name, schema: AccountSettingsSchema }]),
    AuthModule,
    MulterModule.register({
      storage: diskStorage({
        destination: './uploads', // Directory for uploaded files
        filename: (req, file, callback) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const originalExt = extname(file.originalname); // Extract the file extension
          callback(null, `${file.fieldname}-${uniqueSuffix}${originalExt}`);
        },
      }),
    }),
  ],
  controllers: [BotController],
  providers: [BotService, ChatGateway],
  exports: [BotService],
})
export class BotModule {}
