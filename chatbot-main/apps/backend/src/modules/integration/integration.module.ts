import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { IntegrationController } from './integration.controller';
import { ApiKeyService } from './services/api-key.service';
import { ApiKey, ApiKeySchema } from './schemas/api-key.schema';
import { AiServicesModule } from '../ai-services/ai-services.module';
import { ApiKeyManagementController } from './api-key-management.controller';
import { AuthModule } from '../auth/auth.module';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: ApiKey.name, schema: ApiKeySchema }]),
    AiServicesModule,
    AuthModule,
  ],
  controllers: [IntegrationController, ApiKeyManagementController],
  providers: [ApiKeyService],
  exports: [ApiKeyService],
})
export class IntegrationModule {} 