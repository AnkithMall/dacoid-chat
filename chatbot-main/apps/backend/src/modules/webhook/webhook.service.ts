import { Injectable, Logger } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Webhook } from './entities/webhook.entity';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class WebhookService {
  private readonly logger = new Logger(WebhookService.name);

  constructor(
    @InjectModel(Webhook.name) private webhookModel: Model<Webhook>
  ) {}

  async createWebhookEndpoint(accountId: string) {
    const webhookId = uuidv4();
    const webhook = new this.webhookModel({
      userId: accountId,
      webhookId,
      url: `/api/webhook/${webhookId}`,
      fullUrl: `${process.env.BACKEND_URL || 'http://localhost:3000'}/api/webhook/${webhookId}`,
      webhookData: null,
      createdAt: new Date(),
      updatedAt: new Date()
    });
    await webhook.save();
    return webhook;
  }

  async saveWebhookData(webhookId: string, data: any, headers: any, ip: string) {
    this.logger.debug(`Looking for webhook with ID: ${webhookId}`);
    const webhook = await this.webhookModel.findOne({ webhookId });
    
    if (!webhook) {
      this.logger.error(`Webhook not found with ID: ${webhookId}`);
      throw new Error('Webhook not found');
    }

    this.logger.debug(`Found webhook, updating data`);
    webhook.webhookData = {
      payload: data,
      headers,
      ip,
      timestamp: new Date()
    };
    webhook.updatedAt = new Date();
    
    try {
      await webhook.save();
      this.logger.debug(`Successfully saved webhook data`);
      return webhook;
    } catch (error) {
      this.logger.error(`Error saving webhook data: ${error.message}`);
      throw error;
    }
  }

  async getWebhookData(webhookId: string) {
    const webhook = await this.webhookModel.findOne({ webhookId });
    if (!webhook) {
      throw new Error('Webhook not found');
    }
    return webhook.webhookData;
  }

  async getUserWebhooks(accountId: string) {
    return this.webhookModel.find({ userId: accountId }).sort({ updatedAt: -1 });
  }

  async deleteWebhook(webhookId: string, accountId: string) {
    this.logger.debug(`Attempting to delete webhook ${webhookId} for account ${accountId}`);
    const result = await this.webhookModel.findOneAndDelete({ 
      webhookId, 
      userId: accountId 
    });
    
    if (!result) {
      this.logger.error(`Webhook ${webhookId} not found or not owned by account ${accountId}`);
      throw new Error('Webhook not found or unauthorized');
    }
    
    this.logger.debug(`Successfully deleted webhook ${webhookId}`);
    return { message: 'Webhook deleted successfully' };
  }
} 