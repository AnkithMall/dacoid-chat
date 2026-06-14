import { Injectable,NotFoundException ,ConflictException} from '@nestjs/common';
import { CreateBotSettingDto } from './dto/create-bot-setting.dto';
import { UpdateBotSettingDto } from './dto/update-bot-setting.dto';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { BotSettings } from './entities/bot-setting.entity';

@Injectable()
export class BotSettingsService {
  constructor(
    @InjectModel(BotSettings.name) private botSettingsModel: Model<BotSettings>,
  ) {}

  async create(botSettingsData: Partial<BotSettings>): Promise<BotSettings> {
    const updatedOrCreatedBotSettings = await this.botSettingsModel.findOneAndUpdate(
      { asst_id: botSettingsData.asst_id },    // Find by `asst_id`
      botSettingsData,                         // Update with `botSettingsData`
      { new: true, upsert: true }              // Options: return the new doc & upsert
    );

    return updatedOrCreatedBotSettings;
  }
  async findByAccountAndAssistantId(account: string, asst_id: string): Promise<BotSettings> {
    const settings = await this.botSettingsModel.findOne({ account, asst_id });
    if (!settings) {
        throw new NotFoundException('Bot settings not found');
    }
    return settings;
  }

  // In BotSettingsService
  async addAgentToBotSettings(account: string, asst_id: string, agentData: { id: string, name: string, role: string }): Promise<BotSettings> {
    const botSettings = await this.botSettingsModel.findOneAndUpdate(
      { account, asst_id },
      { $push: { agents: agentData } }, // Push new agent into agents array
      { new: true }                     // Return updated document
    );

    if (!botSettings) {
      throw new NotFoundException('Bot settings not found for this account and assistant ID');
    }
    return botSettings;
  }

}
