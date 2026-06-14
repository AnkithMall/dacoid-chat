import { Controller, Get, Post, Body, Param, Query, Headers, Ip, Logger, Delete, HttpStatus } from '@nestjs/common';
import { WebhookService } from './webhook.service';

@Controller('webhook')
export class WebhookController {
  private readonly logger = new Logger(WebhookController.name);

  constructor(private readonly webhookService: WebhookService) {}

  @Post('create')
  async createWebhook(
    @Query('account') account: string
  ) {
    return this.webhookService.createWebhookEndpoint(account);
  }

  @Delete(':id')
  async deleteWebhook(
    @Param('id') id: string,
    @Query('account') account: string
  ) {
    this.logger.debug(`Deleting webhook with ID: ${id}`);
    return this.webhookService.deleteWebhook(id, account);
  }

  @Post(':id')
  async receiveWebhook(
    @Param('id') id: string,
    @Body() data: any,
    @Headers() headers: any,
    @Ip() ip: string
  ) {
    this.logger.debug(`Received webhook request for ID: ${id}`);
    this.logger.debug(`Request data: ${JSON.stringify(data)}`);
    this.logger.debug(`Request headers: ${JSON.stringify(headers)}`);
    this.logger.debug(`Request IP: ${ip}`);

    try {
      const result = await this.webhookService.saveWebhookData(id, data, headers, ip);
      this.logger.debug(`Successfully saved webhook data for ID: ${id}`);
      return {
        status: 'success',
        message: 'Data received and saved successfully',
        data: result
      };
    } catch (error) {
      this.logger.error(`Error processing webhook for ID ${id}: ${error.message}`);
      throw error;
    }
  }

  @Get('data/:id')
  async getWebhookData(
    @Param('id') id: string,
    @Query('account') account: string
  ) {
    return this.webhookService.getWebhookData(id);
  }

  @Get('list')
  async listWebhooks(
    @Query('account') account: string
  ) {
    return this.webhookService.getUserWebhooks(account);
  }
} 