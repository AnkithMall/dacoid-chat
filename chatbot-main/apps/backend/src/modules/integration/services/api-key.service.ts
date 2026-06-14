import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { ApiKey } from '../schemas/api-key.schema';
import { v4 as uuidv4 } from 'uuid';

@Injectable()
export class ApiKeyService {
  constructor(
    @InjectModel(ApiKey.name) private apiKeyModel: Model<ApiKey>,
  ) {}

  async generateApiKey(userId: string, accountId: string, name?: string, description?: string): Promise<ApiKey> {
    const apiKey = new this.apiKeyModel({
      key: `dacoid_${uuidv4()}`,
      userId,
      accountId,
      name,
      description,
    });
    return apiKey.save();
  }

  async validateApiKey(key: string): Promise<ApiKey | null> {
    return this.apiKeyModel.findOne({ key, isActive: true }).exec();
  }

  async deactivateApiKey(key: string): Promise<ApiKey | null> {
    return this.apiKeyModel.findOneAndUpdate(
      { key },
      { isActive: false },
      { new: true }
    ).exec();
  }

  async listApiKeys(userId: string): Promise<ApiKey[]> {
    return this.apiKeyModel.find({ userId }).exec();
  }
} 