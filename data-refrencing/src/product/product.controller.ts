import { Controller, Get, Post } from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  async create() {
    return this.productService.createProduct();
  }
  @Get()
  async getProducts() {
    return this.productService.getAllProducts();
  }
}
