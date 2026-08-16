import { Controller, Get, Post, Body, Patch, Param, Delete, Query, UseInterceptors } from '@nestjs/common';
import { ProductsService } from './products.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { APIResponseInterceptor } from 'src/common/interceptors/api-response-interceptor';

@Controller('products')
// @UseInterceptors(new APIResponseInterceptor())
export class ProductsController {
  constructor(private readonly productsService: ProductsService) {}

  @Post() 
  create(@Body() createProductDto: CreateProductDto) {
    return this.productsService.create(createProductDto);
  }

  @Get()
  findAllPaginated(
    @Query('page') page: string = '1',
    @Query('limit') limit: string = '10') 
    {
    return this.productsService.getProducts(Number(page), Number(limit));
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productsService.getProductById(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productsService.update(+id, updateProductDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productsService.remove(+id);
  }
}
