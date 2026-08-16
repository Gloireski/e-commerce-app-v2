// src/payments/payment.service.ts
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import Stripe from 'stripe';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Order, OrderStatus } from 'src/orders/entities/order.entity';
import { Product } from 'src/products/entities/product.entity';
import { In } from 'typeorm';

interface CheckoutLine {
  productId: string;
  quantity: number;
}

@Injectable()
export class PaymentsService {
  private stripe: Stripe;

  constructor(
    private readonly configService: ConfigService,
    @InjectRepository(Order)
    private readonly orderRepository: Repository<Order>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {
    this.stripe = new Stripe(this.configService.get<string>('STRIPE_SECRET_KEY')!);
  }

  async createCheckoutIntent(customerId: string, lines: CheckoutLine[]) {
    if (lines.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // Re-fetch real prices server-side — never trust a client-sent total.
    // This is the fix for the "totalPrice is client-supplied" issue we
    // flagged earlier: the amount charged now comes entirely from the DB.
    const products = await this.productRepository.findBy({
      id: In(lines.map((l) => l.productId)),
    });

    const orders: Order[] = [];
    let totalAmount = 0;

    for (const line of lines) {
      const product = products.find((p) => p.id === line.productId);
      if (!product) {
        throw new BadRequestException(`Product ${line.productId} not found`);
      }

      const lineTotal = product.price * line.quantity;
      totalAmount += lineTotal;

      const order = this.orderRepository.create({
        product,
        customer: { id: customerId } as any,
        quantity: line.quantity,
        totalPrice: lineTotal,
        status: OrderStatus.PENDING,
      });
      orders.push(order);
    }

    await this.orderRepository.save(orders);

    // Stripe wants integer cents, not decimal currency units.
    const amountInCents = Math.round(totalAmount * 100);

    const paymentIntent = await this.stripe.paymentIntents.create({
      amount: amountInCents,
      currency: 'eur',
      metadata: {
        orderIds: orders.map((o) => o.id).join(','),
        customerId,
      },
    });

    return {
      clientSecret: paymentIntent.client_secret,
      orderIds: orders.map((o) => o.id),
    };
  }

  async handleWebhookEvent(rawBody: Buffer, signature: string) {
    const webhookSecret = this.configService.get<string>('STRIPE_WEBHOOK_SECRET')!;

    let event: Stripe.Event;
    try {
      event = this.stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
      console.log('Webhook event type:', event.type)
      console.log('Metadata:', (event.data.object as Stripe.PaymentIntent).metadata)
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : String(err);
      throw new BadRequestException(`Webhook signature verification failed: ${message}`);
    }

    switch (event.type) {
      case 'payment_intent.succeeded': {
        const intent = event.data.object as Stripe.PaymentIntent;
        const orderIds = intent.metadata.orderIds?.split(',') ?? [];
        if (orderIds.length > 0) {
          await this.orderRepository.update(orderIds, { status: OrderStatus.APPROVED });
        }
        break;
      }
      case 'payment_intent.payment_failed': {
        const intent = event.data.object as Stripe.PaymentIntent;
        const orderIds = intent.metadata.orderIds?.split(',') ?? [];
        if (orderIds.length > 0) {
          await this.orderRepository.update(orderIds, { status: OrderStatus.DECLINED });
        }
        break;
      }
      default:
        // Stripe sends dozens of event types — anything we don't
        // explicitly handle is safely ignored.
        break;
    }

    return { received: true };
  }
}