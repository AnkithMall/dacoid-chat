import { Controller, Post, Body, Get, Param, UseGuards, Query } from '@nestjs/common';
import { DomainWhitelistService } from './domain-whitelist.service';
import { AuthGuard } from '../auth/auth.guard';

@Controller('domain-whitelist')
@UseGuards(AuthGuard)
export class DomainWhitelistController {
  constructor(private readonly domainWhitelistService: DomainWhitelistService) {}

  @Post('request')
  async requestDomainWhitelist(
    @Body('domain') domain: string,
    @Query('userId') userId: string,
  ) {
    return this.domainWhitelistService.requestDomainWhitelist(userId, domain);
  }

  @Get('status')
  async getUserRequests(@Query('userId') userId: string) {
    return this.domainWhitelistService.getUserRequests(userId);
  }

  @Get('pending')
  async getPendingRequests() {
    return this.domainWhitelistService.getPendingRequests();
  }

  @Post('approve/:domain')
  async approveDomain(@Param('domain') domain: string) {
    return this.domainWhitelistService.approveDomain(domain);
  }

  @Post('reject/:domain')
  async rejectDomain(
    @Param('domain') domain: string,
    @Body('reason') reason: string,
  ) {
    return this.domainWhitelistService.rejectDomain(domain, reason);
  }
} 