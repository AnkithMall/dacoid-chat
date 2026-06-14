import { Controller, Get, UseGuards, Req, Post, Body } from '@nestjs/common';
import { AuthGuard } from '../auth/auth.guard';
import { ReferralsService } from './referrals.service';

@Controller('referrals')
export class ReferralsController {
  constructor(private readonly referralsService: ReferralsService) {}

  @Get('code')
  @UseGuards(AuthGuard)
  async getReferralCode(@Req() req) {
    const userName = req.user.user_metadata?.full_name || req.user.email;
    return this.referralsService.getReferralCode(req.user.id, userName);
  }

  @Get('stats')
  @UseGuards(AuthGuard)
  async getReferralStats(@Req() req) {
    return this.referralsService.getReferralStats(req.user.id);
  }

  @Post('process')
  async processReferral(
    @Body('referredId') referredId: string,
    @Body('referralCode') referralCode: string,
  ) {
    if (!referredId || !referralCode) {
       throw new Error('Missing referredId or referralCode');
    }
    return this.referralsService.processReferral(referredId, referralCode);
  }
} 