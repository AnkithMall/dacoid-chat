import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class CreditsService {
  private supabase;

  constructor(private configService: ConfigService) {
    this.supabase = createClient(
      this.configService.get('SUPABASE_URL'),
      this.configService.get('SUPABASE_SERVICE_ROLE_KEY')
    );
  }

  async getCredits(accountId: string) {
    try {
      const { data: account, error: accountError } = await this.supabase
        .rpc('get_user_account', { p_user_id: accountId });

      if (accountError) {
        throw new Error(`Error accessing account: ${accountError.message}`);
      }

      if (!account) {
        throw new Error(`User account not found: ${accountId}`);
      }
      
      const credits = account.credit_count;
      const token =account.token_count;

      console.log("Token from get_user_account",token);
      console.log("credits from get_user_account",credits);
      

      return { credits,token };
    } catch (error) {
      throw error;
    }
  }
} 