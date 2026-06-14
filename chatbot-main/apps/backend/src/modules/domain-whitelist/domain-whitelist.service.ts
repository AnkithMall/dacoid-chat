import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { DomainWhitelist, DomainWhitelistDocument } from './domain-whitelist.entity';

@Injectable()
export class DomainWhitelistService {
  constructor(
    @InjectModel(DomainWhitelist.name)
    private domainWhitelistModel: Model<DomainWhitelistDocument>,
  ) {}

  async requestDomainWhitelist(userId: string, domain: string) {
    // Check if domain already exists
    const existingDomain = await this.domainWhitelistModel.findOne({ domain });
    if (existingDomain) {
      throw new ConflictException('Domain already exists in whitelist');
    }

    // Create new whitelist request
    const whitelistRequest = new this.domainWhitelistModel({
      domain,
      userId,
      status: 'pending',
    });

    return whitelistRequest.save();
  }

  async approveDomain(domain: string) {
    const request = await this.domainWhitelistModel.findOne({ domain });
    if (!request) {
      throw new NotFoundException('Domain whitelist request not found');
    }

    request.status = 'approved';
    return request.save();
  }

  async rejectDomain(domain: string, reason: string) {
    const request = await this.domainWhitelistModel.findOne({ domain });
    if (!request) {
      throw new NotFoundException('Domain whitelist request not found');
    }

    request.status = 'rejected';
    request.reason = reason;
    return request.save();
  }

  async getWhitelistedDomains() {
    return this.domainWhitelistModel.find({ status: 'approved' }).select('domain');
  }

  async getPendingRequests() {
    return this.domainWhitelistModel.find({ status: 'pending' });
  }

  async getUserRequests(userId: string) {
    return this.domainWhitelistModel.find({ userId });
  }

  async getApprovedDomains() {
    const approvedDomains = await this.domainWhitelistModel.find({ status: 'approved' });
    return approvedDomains.map(domain => domain.domain);
  }
} 