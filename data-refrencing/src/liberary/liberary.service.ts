import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Book } from './schema/book.schema';
import { Model } from 'mongoose';
import { Library } from './schema/liberary.schema';

@Injectable()
export class LiberaryService {
  constructor(
    @InjectModel(Book.name) private bookModel: Model<Book>,
    @InjectModel(Library.name) private libraryModel: Model<Library>,
  ) {}
  async createLibrary(): Promise<Library> {
    const book1 = await this.bookModel.create({
      title: 'Js',
      author: 'Mohd Arsalan',
    });
    const book2 = await this.bookModel.create({
      title: 'Css',
      author: 'Azka',
    });
    const library = await this.libraryModel.create({
      name: 'Central Library',
      books: [book1._id, book2._id],
    });
    return library.save();
  }
  async getLibraries(): Promise<Library[]> {
    return this.libraryModel.find().populate('book').exec();
  }
}
