import {
  Controller,
  Post,
  Req,
  Headers,
  BadRequestException,
  Logger,
  RawBodyRequest,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { Request } from 'express';
import { createClient } from '@supabase/supabase-js';

@Controller('stripe')
export class StripeWebhookController {
  private stripe: Stripe;
  private supabase;
  private readonly logger = new Logger(StripeWebhookController.name);

  constructor(
    private configService: ConfigService,
  ) {
    this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY'), {
      apiVersion: '2025-03-31.basil' as Stripe.LatestApiVersion,
    });

    this.supabase = createClient(
      this.configService.get('SUPABASE_URL'),
      this.configService.get('SUPABASE_SERVICE_ROLE_KEY')
    );

    this.logger.debug(`Supabase URL: ${this.configService.get('SUPABASE_URL')}`);
    this.logger.debug('Supabase connection initialized');
  }

  @Post('webhook')
  async handleWebhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('stripe-signature') signature: string,
  ) {
    this.logger.log('Webhook received');
    this.logger.debug(`Signature: ${signature}`);
    
    if (!req.rawBody) {
      console.log("rawBody is not found");
      
      throw new BadRequestException('No raw body found in request');
    }

    let event: Stripe.Event;

    try {
      this.logger.debug('Constructing event with webhook secret');
      event = this.stripe.webhooks.constructEvent(
        req.rawBody,
        signature,
        this.configService.get('STRIPE_WEBHOOK_SECRET'),
      );
      this.logger.log(`Event type: ${event.type}`);
    } catch (err) {
      this.logger.error(`Webhook Error: ${err.message}`);
      throw new BadRequestException(`Webhook Error: ${err.message}`);
    }

    if (event.type === 'payment_intent.succeeded') {
      this.logger.log('Processing payment_intent.succeeded event');
      const paymentIntent = event.data.object as Stripe.PaymentIntent;
      
      this.logger.debug('Payment Intent data:', {
        id: paymentIntent.id,
        amount: paymentIntent.amount,
        metadata: paymentIntent.metadata,
        customer: paymentIntent.customer,
        status: paymentIntent.status
      });

      if (!paymentIntent.metadata?.user_id || !paymentIntent.metadata?.raw_amount) {
        this.logger.error('Missing required metadata in payment intent');
        this.logger.error('Metadata received:', paymentIntent.metadata);
        throw new BadRequestException('Missing required metadata: user_id or raw_amount');
      }

      const userId = paymentIntent.metadata.user_id;
      const rawAmount = parseInt(paymentIntent.metadata.raw_amount || '0', 10);
      const credits = rawAmount * 10;
      const tokens = credits * 10000;

      this.logger.debug(`Processing payment for user ${userId}, amount: ${rawAmount}, credits: ${credits}, tokens: ${tokens}`);

      // Get user account using the RPC function 
      const { data: account, error: accountError } = await this.supabase
        .rpc('get_user_account', { p_user_id: userId });

      if (accountError) {
        this.logger.error(`Error accessing account: ${accountError.message}`);
        throw new BadRequestException(`Error accessing account: ${accountError.message}`);
      }

      if (!account) {
        this.logger.error(`User account not found: ${userId}`);
        throw new BadRequestException(`User account not found: ${userId}`);
      }

      this.logger.debug(`Found user account:`, account);
      this.logger.debug(`Current credit count: ${account.credit_count}`);

      const newCreditCount= (account.credit_count|| 0) + credits;

      console.log("new Credit Count", newCreditCount);

      const { data: updatedAccount, error: updateError }= await this.supabase
        .rpc('update_credit_count',{
          p_user_id: userId,
          p_new_credit_count: newCreditCount
        });      

      if (updateError || !updatedAccount) {
        this.logger.error(`Failed to update user tokens: ${updateError?.message || 'Update unsuccessful'}`);
        throw new BadRequestException(`Failed to update user tokens: ${updateError?.message || 'Update unsuccessful'}`);
      }

      this.logger.log(`Successfully updated credits for user ${userId} from ${account.credit_count} to ${updatedAccount.credit_count}`);
    }

    return { received: true };
  }
}