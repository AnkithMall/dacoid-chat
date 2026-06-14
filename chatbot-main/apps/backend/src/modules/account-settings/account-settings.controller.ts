import { Controller, Get, Post, Body, Patch, Param, Delete, UseGuards } from '@nestjs/common';
import { AccountSettingsService } from './account-settings.service';
import { AccountSetting } from './entities/account-setting.entity';
import { AuthGuard } from '../auth/auth.guard'; // Import your Auth Guard


@Controller('account-settings')
export class AccountSettingsController {
  constructor(private readonly accountSettingsService: AccountSettingsService) {}

  @Get(':account')
  @UseGuards(AuthGuard)
  async getBotSettings(@Param('account') account: string): Promise<AccountSetting> {
    return this.accountSettingsService.findByAccountId(account);
  }
  
  // Endpoint to add or update agent in agents array
  @Patch(':accountId')
  @UseGuards(AuthGuard)
  async upsertAgent(
    @Param('accountId') accountId: string,
    @Body() agentData: { id: string, name: string, avatar: string, role: string }
  ): Promise<AccountSetting> {
    return this.accountSettingsService.upsertAgent(accountId, agentData);
  }

  

}
