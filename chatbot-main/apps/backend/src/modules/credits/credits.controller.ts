import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { CreditsService } from './credits.service';

@Controller('credits')
export class CreditsController {
  constructor(private readonly creditsService: CreditsService) {}

  @Get(':account_id')
  @UseGuards(AuthGuard)
  async getCredits(@Param('account_id') accountId: string) {
    return this.creditsService.getCredits(accountId);
  }
} 