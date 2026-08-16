// src/orders/entities/order.entity.ts
import {
  Product
} from 'src/products/entities/product.entity';
import { User } from 'src/users/entities/user.entity';
import {
  Column,
  Entity,
  ManyToOne,
  PrimaryGeneratedColumn
} from 'typeorm';

export enum OrderStatus {
  PENDING = 'PENDING',
  APPROVED = 'APPROVED',
  DECLINED = 'DECLINED', // by the merchant or payment
  // gateway
  CANCELLED = 'CANCELLED', // by the customer
}

@Entity('orders')
export class Order {
  @PrimaryGeneratedColumn('uuid')
  id!: string;

  @Column()
  quantity!: number;
  // @ManyToOne(() => User, (user) => user.orders)
  // customer: User;

  @Column({ default: OrderStatus.PENDING })
  status!: OrderStatus;

  @Column(
  'decimal', { 
    precision: 10, 
    scale: 2, 
    default: 0,
    transformer: {
      to: (value: number) => value,
      from: (value: string) => parseFloat(value),
    },
  })
  totalPrice!: number;

  @ManyToOne(
    () => Product,
    (product) => product.orders
  )
  product!: Product;

  @Column(
  { type: 'timestamp',
  default: () => 'CURRENT_TIMESTAMP' }
  )
  createdAt!: Date;

  @ManyToOne( () => User, (user) => user.orders )
  customer!: User;
}