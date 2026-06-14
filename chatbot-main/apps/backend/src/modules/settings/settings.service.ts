import { Injectable, NotFoundException } from '@nestjs/common';
import { AccountSettings } from './entities/setting.entity';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class SettingsService {
  constructor(
    @InjectModel(AccountSettings.name) private accountSettingsModel: Model<AccountSettings>,
  ) {
    this.migrateExistingDocuments();
  }

  private async migrateExistingDocuments() {
    try {
      await this.accountSettingsModel.updateMany(
        {},
        {
          $setOnInsert: {
            agents: [{
              id: 'default',
              name: 'Default Agent',
              role: 'default',
              avatar: undefined
            }]
          }
        },
        { upsert: true }
      );
    } catch (error) {
      console.error('Error during migration:', error);
    }
  }

  async createBotSettings(
    account_id: string,
    asst_id: string,
    botSettingsData: {
      asst_id: string;
      botPhoto?: string;
      companyLogo?: string;
      companyName?: string;
      colorTheme: string;
      width?: string;
      maximize?: boolean;
      aiAgentLogo?: string;
    }
  ): Promise<AccountSettings> {
    //console.log('Received botSettingsData:', JSON.stringify(botSettingsData, null, 2));
    
    // Clean up any old field names that might be in the data
    const cleanedData = {
      ...botSettingsData,
      botPhoto: botSettingsData.botPhoto || botSettingsData['agentPhoto'],
      companyName: botSettingsData.companyName || botSettingsData['agentName'],
      aiAgentLogo: botSettingsData.aiAgentLogo || botSettingsData['aiAgentLogo']
    };
    delete cleanedData['agentPhoto'];
    delete cleanedData['agentName'];

    const settings = await this.accountSettingsModel.findOne({account_id});
    
    if(!settings) {
      const newSettings = new this.accountSettingsModel({
        account_id,
        botSettings:[cleanedData],
        agents:[{
          id: account_id,
          name: "Default Agent",
          role: "default",
          avatar: undefined
        }]
      });
      return await newSettings.save();
    }
    
    const botExists = settings.botSettings.some(bot => bot.asst_id === asst_id);
    //console.log('Bot exists:', botExists);

    if (!botExists) {
      // If bot doesn't exist, push new bot settings
      return await this.accountSettingsModel.findOneAndUpdate(
        { account_id },
        { $push: { botSettings: cleanedData } },
        { new: true }
      );
    }

    // If bot exists, update only the provided fields
    const updateObj = {};
    Object.entries(cleanedData).forEach(([key, value]) => {
      if (value !== undefined) {
        updateObj[`botSettings.$[bot].${key}`] = value;
      }
    });

    //console.log('Update object:', updateObj);

    // Use arrayFilters to update the specific bot in the array
    const result = await this.accountSettingsModel.findOneAndUpdate(
      { account_id },
      { $set: updateObj },
      {
        arrayFilters: [{ "bot.asst_id": asst_id }],
        new: true,
        runValidators: true
      }
    );
    
    //console.log('Updated result:', JSON.stringify(result.botSettings, null, 2));
    return result;
  }

  async createSettings(account_id: string, settingsData: Partial<AccountSettings>): Promise<AccountSettings> {
    // Add default agent if no agents are provided
    if (!settingsData.agents || settingsData.agents.length === 0) {
      settingsData.agents = [{
        id: account_id,
        name: "Default Agent",
        role: "default",
        avatar: undefined
      }];
    }
    return this.accountSettingsModel.findOneAndUpdate(
      { account_id },
      settingsData,
      { new: true, upsert: true }
    );
  }

  // Find settings by account and assistant ID
  async findSettingsByAccountAndAssistantId(account_id: string, asst_id: string): Promise<{
    agents: { id: string, name: string, role: string, avatar?: string }[],
    botSetting: {
      asst_id: string,
      botPhoto?: string,
      companyLogo?: string,
      companyName?: string,
      colorTheme: string
      aiAgentLogo?: string
    },
    openai_api_key:string
  }> {
    let settings = await this.accountSettingsModel.findOne({ account_id });
    //console.log("settings => ", settings);
    //console.log("account_id =", account_id);
     
    if (!settings) {
      //throw new NotFoundException('Settings not found for this account and assistant ID');
      // If no settings exist, create a new one with default botSettings
      settings = new this.accountSettingsModel({
        account_id,
        agents: [], // Empty agents array initially
        botSettings: [{
          asst_id,
          colorTheme: "#000000" // Default colorTheme, change as needed
        }]
      });

      await settings.save();
    }
    const agents = settings.agents;
    const botSetting = settings.botSettings.find(botsetting => botsetting.asst_id === asst_id);
    const openai_api_key = settings.openai_api_key
    return {
      agents,
      botSetting,
      openai_api_key
    };
  }

  // Add or update an agent in the agents array for a specific account and assistant ID
  async upsertAgentInSettings(
    accountId: string,
    agentData: { id: string; name: string; avatar: string; role: string }
  ): Promise<AccountSettings> {
    // Find the settings by account and assistant ID
    const settings = await this.accountSettingsModel.findOne({ account_id: accountId });
    if (!settings) {
      throw new NotFoundException('Settings not found for this account and assistant ID');
    }

    const agents = settings.agents || [];
    const agentIndex = agents.findIndex(agent => agent.id === agentData.id);

    if (agentIndex >= 0) {
      // Update the existing agent
      agents[agentIndex] = agentData;
    } else {
      // Add the new agent if not found
      agents.push(agentData);
    }

    settings.agents = agents;
    await settings.save();
    return settings;
  }

  // New method to update account-level OpenAI API key
async updateAccountApiKey(
  account_id: string,
  keyType: 'openai' | 'azure' | 'gemini',
  apiKey: string,
): Promise<AccountSettings> {
  const keyMap = {
    openai: 'openai_api_key',
    azure: 'azure_api_key',
    gemini: 'gemini_api_key',
  };

  const field = keyMap[keyType];

  if (!field) {
    throw new NotFoundException(`Invalid key type: ${keyType}`);
  }

  const settings = await this.accountSettingsModel.findOneAndUpdate(
    { account_id },
    { $set: { [field]: apiKey } },
    { new: true, upsert: true, runValidators: true },
  );

  if (!settings) {
    throw new NotFoundException(`Settings not found for account ${account_id}`);
  }

  return settings;
}


async getApiKeyByAcctID(
  account_id: string,
  keyType: 'openai' | 'azure' | 'gemini',
): Promise<{ apiKey: string }> {
  const keyMap = {
    openai: 'openai_api_key',
    azure: 'azure_api_key',
    gemini: 'gemini_api_key',
  };

  const field = keyMap[keyType];

  if (!field) {
    throw new NotFoundException(`Invalid key type: ${keyType}`);
  }

  const settings = await this.accountSettingsModel.findOne({ account_id }).exec();

  if (!settings) {
    throw new NotFoundException(`Settings not found for account ${account_id}`);
  }

  return { apiKey: settings[field] || "" };
}


async deleteAccountApiKey(
  account_id: string,
  keyType: 'openai' | 'azure' | 'gemini',
): Promise<AccountSettings> {
  const keyMap = {
    openai: 'openai_api_key',
    azure: 'azure_api_key',
    gemini: 'gemini_api_key',
  };

  const field = keyMap[keyType];

  if (!field) {
    throw new NotFoundException(`Invalid key type: ${keyType}`);
  }

  const settings = await this.accountSettingsModel.findOneAndUpdate(
    { account_id },
    { $unset: { [field]: "" } }, // Dynamically unset the selected key
    { new: true }
  );

  if (!settings) {
    throw new NotFoundException(`Settings not found for account ${account_id}`);
  }

  return settings;
}

  

}
