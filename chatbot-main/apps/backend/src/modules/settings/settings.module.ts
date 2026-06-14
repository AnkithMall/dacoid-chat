import { Module } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { SettingsController } from './settings.controller';
import { AuthModule } from '../auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { AccountSettings, AccountSettingsSchema } from './entities/setting.entity';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AccountSettings.name, schema: AccountSettingsSchema }]),
    AuthModule
  ],
  controllers: [SettingsController],
  providers: [SettingsService],
  exports: [SettingsService]
})
export class SettingsModule {}
