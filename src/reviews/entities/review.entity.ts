// src/reviews/entities/review.entity.ts
import { Product } from "src/products/entities/product.entity";
import { Column, Entity, ManyToOne, PrimaryGeneratedColumn } from "typeorm";

@Entity('reviews')
export class Review {
@PrimaryGeneratedColumn('uuid')
id!: string;

@Column('int', { default: 0 })
rating!: number;

@ManyToOne(
  () => Product,
  (product) => product.reviews
)
product!: Product;

@Column('text', { default: '' })
comment!: string;

@Column('timestamp', 
  { default: () => 'CURRENT_TIMESTAMP' }
)
createdAt!: Date;
}
