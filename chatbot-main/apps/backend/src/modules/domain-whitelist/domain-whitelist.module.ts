import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { DomainWhitelistController } from './domain-whitelist.controller';
import { DomainWhitelistService } from './domain-whitelist.service';
import { DomainWhitelist, DomainWhitelistSchema } from './domain-whitelist.entity';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: DomainWhitelist.name, schema: DomainWhitelistSchema },
    ]),
    AuthModule
  ],
  controllers: [DomainWhitelistController],
  providers: [DomainWhitelistService],
  exports: [DomainWhitelistService],
})
export class DomainWhitelistModule {} 