import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ToolCallIntegrationKey } from '../schemas/tool-call-integration-key.schema';

@Injectable()
export class ToolCallIntegrationKeyService {
  constructor(
    @InjectModel(ToolCallIntegrationKey.name) private keyModel: Model<ToolCallIntegrationKey>,
  ) {}

  async createKey(account: string, provider: string, asst_id: string, key: string, name?: string, description?: string, eventTypeId?: string): Promise<ToolCallIntegrationKey> {
    const filter = { account, provider, asst_id };
    const update = {
      key,
      name,
      description,
      isActive: true,
      eventTypeId,
    };
    const options = { upsert: true, new: true, setDefaultsOnInsert: true };

    return this.keyModel.findOneAndUpdate(filter, update, options);
  }

  async getKey(account: string, provider: string, asst_id: string): Promise<ToolCallIntegrationKey | null> {
    return this.keyModel.findOne({ account, provider, asst_id, isActive: true }).exec();
  }

  async deactivateKey(account: string, provider: string, asst_id: string): Promise<ToolCallIntegrationKey | null> {
    return this.keyModel.findOneAndUpdate(
      { account, provider, asst_id },
      { isActive: false },
      { new: true }
    ).exec();
  }
} 