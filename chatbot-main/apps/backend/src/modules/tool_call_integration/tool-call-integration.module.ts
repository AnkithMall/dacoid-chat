import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ToolCallIntegrationKey, ToolCallIntegrationKeySchema } from './schemas/tool-call-integration-key.schema';
import { ToolCallIntegrationKeyService } from './services/tool-call-integration-key.service';
import { ToolCallIntegrationController } from './tool-call-integration.controller';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: ToolCallIntegrationKey.name, schema: ToolCallIntegrationKeySchema },
    ]),
  ],
  providers: [ToolCallIntegrationKeyService],
  controllers: [ToolCallIntegrationController],
  exports: [ToolCallIntegrationKeyService],
})
export class ToolCallIntegrationModule {} 