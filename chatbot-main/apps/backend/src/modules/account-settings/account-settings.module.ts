import { Module } from '@nestjs/common';
import { AccountSettingsService } from './account-settings.service';
import { AccountSettingsController } from './account-settings.controller';
import { AuthModule } from '../auth/auth.module';
import { MongooseModule } from '@nestjs/mongoose';
import { AccountSetting,AccountSettingsSchema } from './entities/account-setting.entity';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: AccountSetting.name, schema: AccountSettingsSchema }]),
    AuthModule
  ],
  controllers: [AccountSettingsController],
  providers: [AccountSettingsService],
})
export class AccountSettingsModule {}
