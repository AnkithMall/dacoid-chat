import { Body, Controller, HttpException, HttpStatus, Post } from '@nestjs/common';
import { ToolCallIntegrationKeyService } from './services/tool-call-integration-key.service';
import { IsString, IsOptional } from 'class-validator';

class SaveToolCallIntegrationKeyDto {
  @IsString()
  account: string;

  @IsString()
  provider: string;

  @IsString()
  asst_id: string;

  @IsString()
  key: string;

  @IsOptional()
  @IsString()
  name?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsString()
  eventTypeId?: string;
}

@Controller('tool-call-integration')
export class ToolCallIntegrationController {
  constructor(private readonly keyService: ToolCallIntegrationKeyService) {}

  @Post('key')
  async saveKey(@Body() body: SaveToolCallIntegrationKeyDto) {
    try {
      const saved = await this.keyService.createKey(
        body.account,
        body.provider,
        body.asst_id,
        body.key,
        body.name,
        body.description,
        body.eventTypeId
      );
      return saved;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
} 