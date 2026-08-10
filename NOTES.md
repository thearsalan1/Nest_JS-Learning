NOTES

HOW TO INSTALL
Installing nest cli
- npm install -g @nestjs/cli

To create nest app
- nest new my-nest-project

To start 
- npm run start

INTRO 
Why nest js needed
it make simple backend dev and make modern architecture. solve the problem of basic express app
Express js is unopininated framework, it has no structrue every one write different structure
In nest js it has same structure 
Express js do not have multiple thing builtin nest has many 
we can create scalable app, good for big projects. Support ts first.

FILE AND FOLDER STURCTURE

DIST
This store compiled version of the application which directly served to production we do not have to edit it. It autmatically get installed

NODE_MODULES
Store module of every thing

SRC
All the code created in src
  app.controller.spects
  - this file is used for testing purpose
  app.controller.ts
  - create controllers
  app.modules.ts
  - all work done in modules we have to register everything here
  app.services.ts
  - bussiness logic controller call this acc to req
  main.ts
  - entry point of the app

Test
This is used for test files and folders

Nest-cli.json
The nest-cli.json file is the configuration file for the NestJS CLI. It tells the CLI how to handle your project structure, schematics, and build options. Think of it as the "map" that Nest uses when you run commands like nest generate, nest build, or nest start.

CONTROLLERS

controllers handler incoming HTTP requests(comes firstly here)
They define routes(eg GET,POST,PUT,DELETE)
Bridge between client and business logics(services)
Organise API endpoints clearly and modularity
Help seprate of concern: routing and business logic
Make code scalable and maintainable
Improve code redablity with clean structure

Decorators
Special function which add metadata to classes or methods
start with @ symbol (@controller, @get)
Tell nestjs how to treate the class or method
used for routing , dependecy injection, validation, etc

HOW TO CREATE CONTROLLER USEING CLI
command - nest g controller <name>
It create the contoller and add it to module

SERVICES
Typescript class with logic like calculations, data access, etc
Used to write business logic in a clean and reusable way
They are marked with @Injectable() so NestJS can use them

WHY SERVICES
To seprate logic from controllers
Make code modular, clean, and testable
Services can be reused in multiple places

Imp points
Always use @Injectable() decorator
Inject services into controllers using constructor injection
Services are part of the Dependency injection system
Logic like fetching data, calculation API call etc

command - nest g service product

**** Important Logic ****
we have to create injector in service means create logic like
import { Injectable } from '@nestjs/common';

@Injectable()
export class ProductService {
  private products = [
    { id: 1, name: 'Mobile', price: 20000 },
    { id: 2, name: 'Mobile', price: 20000 },
    { id: 3, name: 'Mobile', price: 20000 },
  ];
  getAllProducts() {
    return this.products;
  }
  getProductById(id: number) {
    return this.products.find((product) => product.id === id);
  }
}

This is like controller in express app

After services we have to inject and use it to controller
import { Controller, Get, Param } from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  getProduct() {
    return this.productService.getAllProducts();
  }
  @Get(':id')
  getProductByid(@Param('id') id: string) {
    return this.productService.getProductById(Number(id));
  }
}
