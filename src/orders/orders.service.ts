// src/orders/orders.service.ts
import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Order } from './entities/order.entity';
import { Repository } from 'typeorm';
import { Product } from 'src/products/entities/product.entity';
import { PaginationService } from 'src/common/pagination/pagination.service';

@Injectable()
export class OrdersService {
  constructor(
    @InjectRepository(Order)
    private orderRepository: Repository<Order>,

    @InjectRepository(Product)
    private productRepository: Repository<Product>,

    private readonly paginationService: PaginationService,
  ) {}

  async create(createOrderDto: CreateOrderDto) {
    const { customerId, productId, quantity, totalPrice } = createOrderDto;

    const product = await this.productRepository.findOne({
      where: { id: productId },
    });
    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const order = this.orderRepository.create({
      product,
      customer: { id: customerId } as any, // avoids a second query just to attach the relation
      quantity,
      totalPrice,
    });

    await this.orderRepository.save(order);

    return { order };
  }

  async getOrders(customerId: string, page = 1, limit = 10) {
    const orders = await this.orderRepository.find({
      where: { customer: { id: customerId } },
      skip: (page - 1) * limit,
      take: limit,
      relations: { product: true },
      select: {
        product: {
          id: true,
          name: true,
          price: true,
          image: true,
        },
      },
    });

    const totalItems = await this.orderRepository.count({
      where: { customer: { id: customerId } },
    });
    const meta = this.paginationService.getPaginationMeta(page, limit, totalItems);

    return { orders, meta };
  }

  async getOrderById(id: string) {
    const order = await this.orderRepository.findOne({
      where: { id },
      relations: { product: true },
      select: {
        product: {
          id: true,
          name: true,
          price: true,
          image: true,
        },
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    return { order };
  }

  update(id: number, updateOrderDto: UpdateOrderDto) {
    return `This action updates a #${id} order`;
  }

  remove(id: number) {
    return `This action removes a #${id} order`;
  }
}