import { Controller, Get, Post } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly UserService: UserService) {}
  @Get()
  getUsers() {
    return this.UserService.findAll();
  }
  @Post()
  create() {
    return this.UserService.createUser();
  }
}
