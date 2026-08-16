// src/products/products.service.ts
import { Injectable } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Product } from './entities/product.entity';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { PaginationService } from 'src/common/pagination/pagination.service';

@Injectable()
export class ProductsService {
  constructor (
    @InjectRepository(Product)
    private productsRepository: Repository<Product>,

    private readonly paginationService: PaginationService
  ) {}

  async create(createProductDto: CreateProductDto) {
    console.log('see dto', createProductDto);
    const product = this.productsRepository.create(createProductDto);
    await this.productsRepository.save(product);

    return {
      message: 'Product created successfully',
      product,
    }
  }

  async getProducts(page = 1, limit = 10) {
    const products = await this.productsRepository.find({
      skip: (page - 1) * limit,
      take: limit,
    });

    const totalItems = await this.productsRepository.count();
    const meta = this.paginationService.getPaginationMeta(page, limit, totalItems);

    return {
      products,
      meta,
    };
  }
  async getProductById(id: string) {
    const product = await this.productsRepository.findOne({
      where: { id },
    });
    return {
      product,
    };
  }

  findAll() {
    return `This action returns all products`;
  }

  findOne(id: number) {
    return `This action returns a #${id} product`;
  }

  update(id: number, updateProductDto: UpdateProductDto) {
    return `This action updates a #${id} product`;
  }

  remove(id: number) {
    return `This action removes a #${id} product`;
  }
}
