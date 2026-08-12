import { Controller, Get, Post } from '@nestjs/common';
import { LiberaryService } from './liberary.service';

@Controller('liberary')
export class LiberaryController {
  constructor(private readonly librarysService: LiberaryService) {}

  @Post()
  async create() {
    return this.librarysService.createLibrary();
  }
  @Get()
  async getLibraries() {
    return this.librarysService.getLibraries();
  }
}
