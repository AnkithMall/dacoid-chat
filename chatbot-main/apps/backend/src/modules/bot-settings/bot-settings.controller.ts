import { Controller, Get, Post, Body, Patch, Param, Delete ,UseGuards} from '@nestjs/common';
import { BotSettingsService } from './bot-settings.service';
import { BotSettings } from './entities/bot-setting.entity';
import { AuthGuard } from '../auth/auth.guard'; // Import your Auth Guard

@Controller('bot-settings')
export class BotSettingsController {
  constructor(private readonly botSettingsService: BotSettingsService) {}

  @Post()
  @UseGuards(AuthGuard)
  async createBotSettings(@Body() botSettingsData: Partial<BotSettings>): Promise<BotSettings> {
    return this.botSettingsService.create(botSettingsData);
  }

  @Get(':account/:asst_id')
  @UseGuards(AuthGuard)
  async getBotSettings(@Param('account') account: string, @Param('asst_id') asst_id: string): Promise<BotSettings> {
    return this.botSettingsService.findByAccountAndAssistantId(account, asst_id);
  }

  // In BotSettingsController
  @Patch(':account/:asst_id')
  @UseGuards(AuthGuard)
  async addAgentToSettings(
    @Param('account') account: string,
    @Param('asst_id') asst_id: string,
    @Body() agentData: { id: string, name: string, role: string }
  ): Promise<BotSettings> {
    return this.botSettingsService.addAgentToBotSettings(account, asst_id, agentData);
  }

}
