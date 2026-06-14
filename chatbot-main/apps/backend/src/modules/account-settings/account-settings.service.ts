import { Injectable,NotFoundException } from '@nestjs/common';
import { AccountSetting } from './entities/account-setting.entity';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';

@Injectable()
export class AccountSettingsService {
  constructor(
    @InjectModel(AccountSetting.name) private accountSettingsModel: Model<AccountSetting>,
  ) {}
  // Method to add or update an agent in the agents array
  async upsertAgent(accountId: string, agentData: { id: string, name: string, avatar: string, role: string }): Promise<AccountSetting> {
    // Step 1: Find the AccountSetting document by accountId
    const accountSetting = await this.accountSettingsModel.findOne({ account_id: accountId });
  
    // Step 2: Initialize or modify the agents array
    let agents = accountSetting ? accountSetting.agents : [];
    
    // Step 3: Check if agent with the given id exists
    const agentIndex = agents.findIndex(agent => agent.id === agentData.id);
  
    if (agentIndex >= 0) {
      // Update the existing agent data in place
      // console.log("new agent data ",agentData);
      
      agents[agentIndex] = agentData;
      // console.log("updated agents arr ",agents);
      
    } else {
      // Add the new agent if not found
      agents.push(agentData);
    }
  
    // Step 4: Update the document with the modified agents array
    const updatedAccountSetting = await this.accountSettingsModel.findOneAndUpdate(
      { account_id: accountId },
      { agents },
      { new: true, upsert: true }  // Return the updated document, create if doesn't exist
    );
    // console.log(updatedAccountSetting);
    
    return updatedAccountSetting;
  }
  
  async findByAccountId(account_id: string): Promise<AccountSetting> {
    const settings = await this.accountSettingsModel.findOne({ account_id });
    console.log(account_id,settings);
    
    if (!settings) {
        throw new NotFoundException('Account settings not found');
    }
    return settings;
  }
  
}
