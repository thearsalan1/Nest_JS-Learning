# NestJS Notes

## 1. Installation & Setup

**Install Nest CLI globally:**
```bash
npm install -g @nestjs/cli
```

**Create a new Nest project:**
```bash
nest new my-nest-project
```

**Run the app:**
```bash
npm run start
```

---

## 2. Why NestJS?

- Express.js is **unopinionated** — it gives no fixed structure, so every developer/team ends up organizing projects differently.
- NestJS enforces a **consistent, modern architecture** out of the box.
- Many things that Express lacks natively (DI, module system, decorators, structure) come **built-in** with Nest.
- Great for **large, scalable applications** — TypeScript-first by design.

---

## 3. File & Folder Structure

| Folder/File | Purpose |
|---|---|
| `dist/` | Compiled output served in production. Auto-generated — never edit directly. |
| `node_modules/` | All installed dependencies. |
| `src/` | Your actual application code lives here. |
| `test/` | Test files and test-related folders. |
| `nest-cli.json` | Configuration file for the Nest CLI — tells it how to handle project structure, schematics, and build options. Think of it as the "map" Nest uses for commands like `nest generate`, `nest build`, `nest start`. |

### Inside `src/`

| File | Purpose |
|---|---|
| `app.controller.spec.ts` | Test file for the controller. |
| `app.controller.ts` | Defines controllers (handles routes). |
| `app.module.ts` | Root module — everything gets registered here. |
| `app.service.ts` | Business logic, called by the controller as needed. |
| `main.ts` | Entry point of the application. |

---

## 4. Controllers

**Role:** First point of contact for an incoming HTTP request.

- Receive incoming HTTP requests.
- Define routes (`GET`, `POST`, `PUT`, `DELETE`).
- Act as a **bridge** between the client and business logic (services).
- Organize API endpoints clearly and modularly.
- Enforce **separation of concerns**: routing vs. business logic.
- Improve scalability, maintainability, and readability.

**Create a controller via CLI:**
```bash
nest g controller <name>
```
This creates the controller file and automatically registers it in the module.

### Decorators (quick note)
- Special functions that add **metadata** to classes or methods.
- Always start with `@` (e.g. `@Controller()`, `@Get()`).
- Tell NestJS how to treat that class/method.
- Used for routing, dependency injection, validation, etc.

---

## 5. Services

**Role:** Holds the actual business logic (calculations, data access, etc.)

- Written as plain TypeScript classes.
- Marked with `@Injectable()` so NestJS can manage and inject them.
- Keeps logic **clean, reusable, and testable**.

**Why use services?**
- Separates logic from controllers.
- Makes code modular and easier to test.
- Can be reused across multiple controllers/modules.

**Key points:**
- Always use the `@Injectable()` decorator.
- Inject services into controllers via **constructor injection**.
- Services are part of Nest's Dependency Injection (DI) system.
- Typical responsibilities: fetching data, calculations, calling external APIs.

**Create a service via CLI:**
```bash
nest g service product
```

### Example — Service
```ts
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
```
> This plays the same role as a "controller" in a plain Express app (i.e., where the actual data logic lives).

### Example — Injecting the Service into a Controller
```ts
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
  getProductById(@Param('id') id: string) {
    return this.productService.getProductById(Number(id));
  }
}
```

---

## 6. Modules

**Role:** A container that groups related controllers and services together — like a folder dedicated to one feature.

- Core building block of Nest's architecture.
- Every Nest app has **at least one module** (the root `AppModule`).

**Generate a module via CLI:**
```bash
nest g module <name>
```

**Workflow:**
1. Generate the module.
2. Generate a service and controller with the same name — they go inside that module.
3. Register the new module inside the parent module (`app.module.ts`).

---

## 7. The Restaurant Analogy 🍽️

A simple way to remember the flow:

| Real World | NestJS |
|---|---|
| Waiter | Controller |
| Kitchen | Service |
| Customer | Client/User |

**Flow:** The waiter (**controller**) takes the request → passes it to the kitchen (**service**) to process → kitchen returns the result → waiter delivers it back to the customer (**client**).

---

## 8. Core Terminology

| Term | Analogy | Description |
|---|---|---|
| **User (Client)** | Customer | The person/app sending the request. |
| **Controller** | Receptionist | Receives the client's HTTP request, calls the right service method, and sends the response back. |
| **Service** | Kitchen | Contains business logic — fetching data, applying rules. |
| **Provider** | — | Any class that can be injected and reused (services, custom classes). Registered in a module to be used via Dependency Injection. |
| **Module** | Department | Container that groups controllers, services, and providers of a related feature. Helps scalability. |
| **Dependency Injection (DI)** | — | NestJS automatically provides services where needed — you never manually create instances. Improves testability and reusability. |
| **Decorators** | — | Special functions (start with `@`) that tell NestJS how to treat a class, method, or variable. Used for routing, injection, validation, etc. |

---

## 9. Quick Recap

- **Architecture:** Modular, scalable, maintainable — encourages reusable, well-structured code.
- **Flow:** Request → Controller → Service → Response.
- **Everything is registered in a Module**, and modules are wired together starting from `AppModule`.

---

## 10. Dependency Injection (DI)

**Definition:** A mechanism where the framework **automatically provides** the required dependencies (like services) to a class — you never create them manually with `new`.

**Why it matters:**
- Makes code **reusable**.
- Makes **testing easier** (you can swap in a mock/fake service instead of the real one).
- Promotes **loose coupling** — classes don't get tightly bound to each other's concrete implementations.

### How it actually works inside a Module

Every module has a `providers` array — this is where you register services so NestJS's DI container knows about them and can inject them wherever needed.

```ts
// product.module.ts
import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  controllers: [ProductController],
  providers: [ProductService],   // 👈 DI container registers ProductService here
})
export class ProductModule {}
```

Once `ProductService` is listed in `providers`, NestJS will **automatically create and inject an instance** of it anywhere it's asked for via constructor injection:

```ts
// product.controller.ts
@Controller('product')
export class ProductController {
  // 👇 Nest sees ProductService is needed, looks it up in its DI container,
  // and injects the same shared instance automatically.
  constructor(private readonly productService: ProductService) {}
}
```

> You never write `new ProductService()` yourself — Nest handles the object creation and hands it to whatever class asks for it in its constructor. That's Dependency Injection in action.

---

## 11. API & REST

### What is an API?
- **API** = Application Programming Interface.
- Allows two applications to **talk to each other**.
- Acts as a **bridge between frontend and backend**.

### What is a REST API?
- **REST** = Representational State Transfer.
- A type of API that follows a specific set of rules/conventions.
- Uses standard **HTTP methods** to perform actions.
- Simple, stateless, and scalable.

### HTTP Methods (CRUD)

| Method | Meaning | Typical Use |
|---|---|---|
| **GET** | Read | Fetch data (e.g., get all products, or one by id). Doesn't modify anything. |
| **POST** | Create | Send data to the server to create a new resource. |
| **PUT** | Update (full) | Replace an entire existing resource with new data. |
| **PATCH** | Update (partial) | Update only specific fields of an existing resource. |
| **DELETE** | Delete | Remove a resource. |

### Example — All 5 methods together in one Module

**Service (`product.service.ts`):**
```ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class ProductService {
  private products = [
    { id: 1, name: 'Mobile', price: 20000 },
    { id: 2, name: 'Laptop', price: 55000 },
  ];

  findAll() {
    return this.products;
  }

  findOne(id: number) {
    return this.products.find((p) => p.id === id);
  }

  create(data: { name: string; price: number }) {
    const newProduct = { id: Date.now(), ...data };
    this.products.push(newProduct);
    return newProduct;
  }

  update(id: number, data: { name: string; price: number }) {
    const product = this.findOne(id);
    if (product) Object.assign(product, data); // full replace
    return product;
  }

  patch(id: number, data: Partial<{ name: string; price: number }>) {
    const product = this.findOne(id);
    if (product) Object.assign(product, data); // partial update
    return product;
  }

  remove(id: number) {
    this.products = this.products.filter((p) => p.id !== id);
    return { message: `Product ${id} deleted` };
  }
}
```

**Controller (`product.controller.ts`):**
```ts
import {
  Controller, Get, Post, Put, Patch, Delete,
  Param, Body,
} from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  getAll() {
    return this.productService.findAll();
  }

  @Get(':id')
  getOne(@Param('id') id: string) {
    return this.productService.findOne(Number(id));
  }

  @Post()
  create(@Body() body: { name: string; price: number }) {
    return this.productService.create(body);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() body: { name: string; price: number }) {
    return this.productService.update(Number(id), body);
  }

  @Patch(':id')
  patch(@Param('id') id: string, @Body() body: Partial<{ name: string; price: number }>) {
    return this.productService.patch(Number(id), body);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(Number(id));
  }
}
```

**Module (`product.module.ts`):**
```ts
import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  controllers: [ProductController],
  providers: [ProductService],
})
export class ProductModule {}
```

> Notice how DI ties this whole example together: `ProductModule` registers `ProductService` as a provider → `ProductController` asks for it in its constructor → Nest injects it automatically → each REST endpoint (`GET`/`POST`/`PUT`/`PATCH`/`DELETE`) just calls the matching service method.