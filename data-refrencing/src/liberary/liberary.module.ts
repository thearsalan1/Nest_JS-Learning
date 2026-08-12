import { Module } from '@nestjs/common';
import { LiberaryService } from './liberary.service';
import { LiberaryController } from './liberary.controller';
import { MongooseModule } from '@nestjs/mongoose';
import { Library, LibrarySchema } from './schema/liberary.schema';
import { Book, bookSchema } from './schema/book.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      {
        name: Library.name,
        schema: LibrarySchema,
      },
      {
        name: Book.name,
        schema: bookSchema,
      },
    ]),
  ],
  providers: [LiberaryService],
  controllers: [LiberaryController],
})
export class LiberaryModule {}
