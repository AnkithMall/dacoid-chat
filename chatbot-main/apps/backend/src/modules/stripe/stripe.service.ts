import { Injectable } from '@nestjs/common';
import Stripe from 'stripe';
import { ConfigService } from '@nestjs/config';
import { createClient } from '@supabase/supabase-js';

@Injectable()
export class StripeService {
  private stripe: Stripe;
  private supabase;

  constructor(private configService: ConfigService) {
    this.stripe = new Stripe(this.configService.get('STRIPE_SECRET_KEY'), {
      apiVersion: '2025-03-31.basil' as Stripe.LatestApiVersion,
    });

    this.supabase = createClient(
      this.configService.get('SUPABASE_URL'),
      this.configService.get('SUPABASE_SERVICE_ROLE_KEY')
    );
  }

  async createPaymentIntent(amount: number, userId: string) {
    const intent = await this.stripe.paymentIntents.create({
      amount: amount * 100,
      currency: 'usd',
      metadata: { user_id: userId, raw_amount: amount.toString() },
    });

    return {
      clientSecret: intent.client_secret,
    };
  }

  calculateCredits(amount: number): number {
    return amount * 10;
  }

  calculateTokens(credits: number): number {
    return credits * 10000;
  }
}
