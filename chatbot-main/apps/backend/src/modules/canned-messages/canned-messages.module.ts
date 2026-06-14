import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { CannedMessagesController } from './canned-messages.controller';
import { CannedMessagesService } from './canned-messages.service';
import { CannedMessage, CannedMessageSchema } from './entities/canned-message.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: CannedMessage.name, schema: CannedMessageSchema }
    ]),
    AuthModule
  ],
  controllers: [CannedMessagesController],
  providers: [CannedMessagesService],
  exports: [CannedMessagesService]
})
export class CannedMessagesModule {}