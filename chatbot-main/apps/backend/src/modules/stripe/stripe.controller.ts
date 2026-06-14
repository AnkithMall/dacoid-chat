import { Controller, Post, Body } from '@nestjs/common';
import { StripeService } from './stripe.service';

@Controller('stripe')
export class StripeController {
  constructor(private readonly stripeService: StripeService) {}

  @Post('create-payment-intent')
  async createIntent(@Body() body: { amount: number; userId: string }) {
    const { amount, userId } = body;
    return this.stripeService.createPaymentIntent(amount, userId);
  }
}
