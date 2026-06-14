import { Controller, Get, Post, Body, Patch, Param, Delete,UseGuards,BadRequestException } from '@nestjs/common';
import { SettingsService } from './settings.service';
import { AccountSettings } from './entities/setting.entity';
import { AuthGuard } from '../auth/auth.guard';

@Controller('settings')
export class SettingsController {
  constructor(private readonly settingsService: SettingsService) {}

  // Create settings
  @Post(':account_id')
  @UseGuards(AuthGuard)
  async createSettings(
    @Param('account_id') account_id: string,
    @Body() settingsData: Partial<AccountSettings>): Promise<AccountSettings> {
    return this.settingsService.createSettings(account_id, settingsData);
  }

  // Create bot settings
  @Patch(':account_id/bot/:asst_id')
  @UseGuards(AuthGuard)
  async createBotSettings(
    @Param('account_id') account_id: string,
    @Param('asst_id') asst_id: string,
    @Body() botSettingsData: {
      asst_id: string;
      botPhoto?: string;
      companyLogo?: string;
      companyName?: string;
      colorTheme: string;
      width?: string;
      maximize?: boolean;
      aiAgentLogo?: string;
    }): Promise<AccountSettings> {
    return this.settingsService.createBotSettings(account_id, asst_id, botSettingsData);
  }

  // Get settings by account and assistant ID
  @Get(':account_id/:asst_id')
  async getSettingsByAccountAndAssistant(
    @Param('account_id') account_id: string,
    @Param('asst_id') asst_id: string
  ): Promise<{
    agents:{ id: string,name: string,role: string,avatar?: string}[],
    botSetting:{ asst_id:string,botPhoto?:string,companyLogo?:string,companyName?:string,colorTheme:string,aiAgentLogo?:string},
    openai_api_key:string
  }> {
    return this.settingsService.findSettingsByAccountAndAssistantId(account_id, asst_id);
  }

  // Add or update an agent in settings agents array
  @Post(':account_id/agent')
  @UseGuards(AuthGuard)
  async upsertAgentInSettings(
    @Param('account_id') account_id: string,
    @Body() agentData: { id: string; name: string; avatar: string; role: string }
  ): Promise<AccountSettings> {
    return this.settingsService.upsertAgentInSettings(account_id, agentData);
  }

  // New endpoint to update account-level OpenAI API key
@Post(':account_id/account-api-key/:key_type')
@UseGuards(AuthGuard)
async updateAccountApiKey(
  @Param('account_id') account_id: string,
  @Param('key_type') keyType: 'openai' | 'azure' | 'gemini',
  @Body('account_api_key') apiKey: string,
): Promise<AccountSettings> {
  if (!apiKey || !apiKey.trim()) {
    throw new BadRequestException(`${keyType} API key is required`);
  }
  return this.settingsService.updateAccountApiKey(account_id, keyType, apiKey);
}

@Get(':account_id/account-api-key/:key_type')
@UseGuards(AuthGuard)
async getApiKeyByAcctID(
  @Param('account_id') account_id: string,
  @Param('key_type') keyType: 'openai' | 'azure' | 'gemini',
) {
  return this.settingsService.getApiKeyByAcctID(account_id, keyType);
}

@Delete(':account_id/account-api-key/:key_type')
@UseGuards(AuthGuard)
async deleteAccountApiKey(
  @Param('account_id') account_id: string,
  @Param('key_type') keyType: 'openai' | 'azure' | 'gemini',
): Promise<AccountSettings> {
  console.log(`Delete ${keyType} API Key for account ${account_id}`);
  return this.settingsService.deleteAccountApiKey(account_id, keyType);
}


  
}
