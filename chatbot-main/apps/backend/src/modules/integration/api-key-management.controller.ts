import { Controller, Post, Get, Delete, Body, Param, Request, HttpException, HttpStatus, UseGuards, Query } from '@nestjs/common';
import { ApiKeyService } from './services/api-key.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('api-key-management')
@UseGuards(AuthGuard)
export class ApiKeyManagementController {
  constructor(private readonly apiKeyService: ApiKeyService) {}

  @Post()
  async generateApiKey(
    @Body() body: { 
      name?: string; 
      description?: string;
      userId: string;
      accountId: string;
    }
  ) {
    try {
      if (!body.userId) {
        throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
      }

      if (!body.accountId) {
        throw new HttpException('Account ID is required', HttpStatus.BAD_REQUEST);
      }

      const apiKey = await this.apiKeyService.generateApiKey(
        body.userId,
        body.accountId,
        body.name,
        body.description
      );
      return apiKey;
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Get()
  async listApiKeys(@Query('userId') userId: string) {
    try {
      if (!userId) {
        throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
      }

      return await this.apiKeyService.listApiKeys(userId);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }

  @Delete(':key')
  async deactivateApiKey(
    @Param('key') key: string,
    @Query('userId') userId: string
  ) {
    try {
      if (!userId) {
        throw new HttpException('User ID is required', HttpStatus.BAD_REQUEST);
      }

      return await this.apiKeyService.deactivateApiKey(key);
    } catch (error) {
      throw new HttpException(error.message, HttpStatus.INTERNAL_SERVER_ERROR);
    }
  }
} 