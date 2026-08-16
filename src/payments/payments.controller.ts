// src/payments/payments.controller.ts
import { Body, Controller, Headers, Post, Req } from '@nestjs/common';
import type { Request } from 'express';
import type { RawBodyRequest } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { Auth } from 'src/auth/decorators/auth.decorator';
import { CurrentUser } from 'src/auth/decorators/current-user.decorator';

@Controller('payments')
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Auth()
  @Post('intent')
  createIntent(
    @CurrentUser() user: any,
    @Body() body: { lines: { productId: string; quantity: number }[] },
  ) {
    return this.paymentsService.createCheckoutIntent(user.sub, body.lines);
  }

  // No @Auth() here — Stripe calls this directly, it has no JWT.
  // Trust comes entirely from the signature check inside the service.
  @Post('webhook')
  handleWebhook(@Req() req: RawBodyRequest<Request>, @Headers('stripe-signature') signature: string) {
    return this.paymentsService.handleWebhookEvent(req.rawBody!, signature);
  }
}