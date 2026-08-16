// src/products/entities/product.entity.ts
import { Order } from 'src/orders/entities/order.entity';
import { Review } from 'src/reviews/entities/review.entity';
import {
    Column,
    Entity,
    OneToMany,
    PrimaryGeneratedColumn
} from 'typeorm';

@Entity('products')
export class Product {
    @PrimaryGeneratedColumn('uuid')
    id!: string;

    @Column('text')
    name!: string;

    @Column('text')
    description!: string;

    @Column('decimal', { 
      default: 0.0,
      transformer: {
        to: (value: number) => value,
        from: (value: string) => parseFloat(value),
      }
    })
    price!: number;

    @Column('text', { default: 'no-image.png' })
    image!: string;

    @Column({
        type: 'simple-json',
        default: {},
        comment: "a key-value pair that represents the product's specs",
    })
    specs!: Record<string, string>;

    @Column({
        type: 'timestamp',
        default: () => 'CURRENT_TIMESTAMP'
    })
    createdAt!: Date;

    @OneToMany(() => Order, (order) => order.product)
    orders!: Order[];

    @OneToMany(() => Review, (review) => review.product)
    reviews!: Review[];
}