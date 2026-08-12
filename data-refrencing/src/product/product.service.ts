import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Product } from './schema/product.schema';
import { Model } from 'mongoose';

@Injectable()
export class ProductService {
  constructor(
    @InjectModel(Product.name) private readonly productModel: Model<Product>,
  ) {}

  async createProduct(): Promise<Product> {
    const product = new this.productModel({
      title: 'Laptop',
      tags: [
        { name: 'Lenovo' },
        { name: 'Mobile' },
        { name: 'Laptop' },
        { name: 'price' },
      ],
    });
    return product.save();
  }
  async getAllProducts(): Promise<Product[]> {
    return this.productModel.find().exec();
  }
}
