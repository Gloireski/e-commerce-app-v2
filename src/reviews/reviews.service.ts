// src/reviews/reviews.service.ts
import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { PaginationService } from 'src/common/pagination/pagination.service';
import { Repository } from 'typeorm';
import { Review } from './entities/review.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Product } from 'src/products/entities/product.entity';

@Injectable()
export class ReviewsService {

  constructor (
    @InjectRepository(Review)
    private reviewsRepository: Repository<Review>,
    
    @InjectRepository(Product)
    private productRepository: Repository<Product>,

    private readonly paginationService: PaginationService
  ) {}

  async create(createReviewDto: CreateReviewDto) {
    try {
      const {
        productId, rating, comment
      } = createReviewDto;

      const product =
        await this.productRepository.findOne
        ({
          where: {
            id: productId,
          },
        });
        if (!product) {
          return {
            message: 'Product not found!',
          };
        }

      const review = this.reviewsRepository.create({
        product,
        rating,
        comment
      });
      await this.reviewsRepository.save(review);

      return {
        message: 'Review created successfully',
        review,
      };
    } catch (error) {
      throw new InternalServerErrorException('Failed to create review');
    }
  }

  async getReviews(page = 1, limit = 10) {
    const reviews = await this.reviewsRepository.find({
      skip: (page - 1) * limit,
      take: limit,
      relations: {
        product: true,
      },

      select: {
        product: {
          name: true,
          price: true
        }
      }
    });

    const totalItems = await this.reviewsRepository.count();
    const meta = this.paginationService.getPaginationMeta(page, limit, totalItems);

    return {
      reviews,
      meta,
    };
  }

  async getReviewById(id: string) {
  const review = await this.reviewsRepository.findOne({
    where: { id },
    relations: { product: true },
    select: {
      product: {
        name: true,
        price: true,
      },
    },
  });
  return { review };
}
}
