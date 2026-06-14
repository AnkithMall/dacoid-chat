import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class ReferralsService {
  private supabase;

  constructor(private configService: ConfigService) {
    this.supabase = createClient(
      this.configService.get('SUPABASE_URL'),
      this.configService.get('SUPABASE_SERVICE_ROLE_KEY')
    );
  }

  async getReferralCode(userId: string, userName: string) {
    try {
      // First try to get existing code from user metadata using the RPC
      const { data: existingCode, error: getError } = await this.supabase
        .rpc('get_referral_code', {
          user_id: userId
        });

      if (getError) {
        console.error('Error calling get_referral_code RPC:', getError);
        // If the error is specifically that the function doesn't exist or permissions, handle gracefully
        // For now, we'll throw, as the function should exist if the DB script was run.
        throw getError;
      }

      // If no code exists (RPC returns null/empty), generate one using the RPC
      if (!existingCode) {
        console.log(`No existing referral code for user ${userId}. Generating new code.`);
        const { data: newCode, error: generateError } = await this.supabase
          .rpc('generate_referral_code', {
            user_id: userId,
            user_name: userName // Pass user name to the RPC
          });

        if (generateError) {
          console.error('Error calling generate_referral_code RPC:', generateError);
           // Check if the error is due to max attempts reached in the RPC
           if (generateError.message.includes('Could not generate unique referral code')){
             throw new Error('Failed to generate a unique referral code. Please try again later.');
           }
          throw generateError;
        }
        console.log(`Generated new referral code for user ${userId}: ${newCode}`);
        return { code: newCode };
      }

      console.log(`Existing referral code for user ${userId}: ${existingCode}`);
      return { code: existingCode };
    } catch (error) {
      console.error('Error in ReferralsService.getReferralCode:', error);
      throw error; // Re-throw the error for the controller to handle
    }
  }

  // Method to process the referral after a user signs up and confirms email
  // Called from the registration page after successful signup (but reward happens on email confirm)
  async processReferral(referredId: string, referralCode: string) {
    try {
       console.log(`Attempting to process referral for referred user ${referredId} with code ${referralCode}`);

      // 1. Find the referrer's user ID using the referral code via RPC
      const { data: referrerId, error: referrerError } = await this.supabase
        .rpc('get_referrer_by_code', {
          p_referral_code: referralCode // Use the parameter name as defined in the RPC
        });

      if (referrerError) {
        console.error('Error calling get_referrer_by_code RPC:', referrerError);
        // Depending on your flow, you might not want to throw if the code is invalid,
        // but log and don't create a referral record.
        // For now, we'll log the error and return, indicating process did not complete.
        console.warn(`Could not find referrer for code ${referralCode}. Referral not processed.`);
         // We don't throw a user-facing error here, as an invalid code shouldn't block signup.
         return { success: false, message: 'Invalid referral code' };
      }

      if (!referrerId) {
         console.warn(`get_referrer_by_code RPC returned null for code ${referralCode}. Referral not processed.`);
         return { success: false, message: 'Invalid or inactive referral code' };
      }

      console.log(`Found referrer ID ${referrerId} for code ${referralCode}`);

      // 2. Call the process_referral RPC to create the pending referral record
      // The actual reward happens when the referred user confirms their email (handled by DB trigger/functions)
      const { error: processError } = await this.supabase
        .rpc('process_referral', {
          p_referrer_id: referrerId, // Use the referrerId found
          p_referred_id: referredId, // The newly signed-up user's ID
          p_referral_code: referralCode // The code used for this referral
        });

      if (processError) {
        console.error('Error calling process_referral RPC:', processError);
         // Handle specific process_referral errors, e.g., user already referred
        if (processError.message.includes('has already been referred')) {
             console.warn(`User ${referredId} has already been referred.`);
             return { success: false, message: 'You have already been referred.' };
        }
        // For other errors, you might throw or return a failure status
        throw processError; // Re-throw unexpected errors
      }

       console.log(`Referral record successfully created for referred user ${referredId}. Reward pending email confirmation.`);
       return { success: true, message: 'Referral linked successfully. Reward pending email confirmation.' };

    } catch (error) {
      console.error('Error in ReferralsService.processReferral:', error);
       // Catch any unexpected errors from RPC calls
      throw new Error(`Referral processing failed: ${error.message}`);
    }
  }

  async getReferralStats(userId: string) {
    try {
      console.log(`Fetching referral stats for user ${userId}`);
      const { data, error } = await this.supabase
        .rpc('get_referral_stats', {
          user_id: userId // Use the parameter name as defined in the RPC
        });

      if (error) {
         console.error('Error calling get_referral_stats RPC:', error);
         throw error;
      }

      // The RPC returns JSON stats, return it directly
      console.log(`Referral stats for user ${userId}:`, data);
      return data;
    } catch (error) {
      console.error('Error in ReferralsService.getReferralStats:', error);
      throw error;
    }
  }
} 