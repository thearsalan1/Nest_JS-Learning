# NestJS Notes

## 1. Installation & Setup

**Install Nest CLI globally:**
```bash
npm install -g @nestjs/cli
```
This installs the `nest` command globally so it's available in any terminal/project.

**Create a new Nest project:**
```bash
nest new my-nest-project
```
Scaffolds a new Nest application with a default folder structure, TypeScript config, and boilerplate `AppModule`/`AppController`/`AppService`.

**Run the app:**
```bash
npm run start
```
Starts the app in normal mode. Use `npm run start:dev` during development — it runs with `--watch`, so the server restarts automatically on file changes.

---

## 2. Why NestJS?

- Express.js is **unopinionated** — it gives no fixed structure, so every developer/team ends up organizing projects differently.
- NestJS enforces a **consistent, modern architecture** out of the box.
- Many things that Express lacks natively (DI, module system, decorators, structure) come **built-in** with Nest.
- Great for **large, scalable applications** — TypeScript-first by design.
- Under the hood, Nest still uses Express (or optionally Fastify) — it's a framework built *on top of* them, adding structure and conventions.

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
nest g controller product
```
`g` is short for `generate`. This creates `product.controller.ts` (and a `.spec.ts` test file) and **automatically registers it** in the nearest module's `controllers` array — you don't have to wire it up by hand.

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
Generates `product.service.ts` and auto-registers it in the module's `providers` array.

### Example — Service
```ts
import { Injectable } from '@nestjs/common';

@Injectable()
export class ProductService {
  private products = [
    { id: 1, name: 'Mobile', price: 20000 },
    { id: 2, name: 'Laptop', price: 55000 },
  ];

  getAllProducts() {
    return this.products;
  }

  getProductById(id: number) {
    return this.products.find((product) => product.id === id);
  }
}
```
> This plays the same role as the "data logic" part of a plain Express route handler — except it's isolated from routing concerns entirely.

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
nest g module product
```
Creates `product.module.ts` and automatically imports it into `AppModule`.

**Workflow:**
1. Generate the module.
2. Generate a service and controller with the same name — they go inside that module.
3. Nest auto-registers the controller/service into that module, and the module into `AppModule`.

---

## 7. The Restaurant Analogy 🍽️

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
  providers: [ProductService],   // DI container registers ProductService here
})
export class ProductModule {}
```

Once `ProductService` is listed in `providers`, NestJS will **automatically create and inject an instance** of it anywhere it's asked for via constructor injection:

```ts
// product.controller.ts
@Controller('product')
export class ProductController {
  // Nest sees ProductService is needed, looks it up in its DI container,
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

---

## 12. DTOs & Interfaces

### What is a DTO (Data Transfer Object)?
- An object that carries data **between layers** — e.g. from client → backend.
- Used to **define the shape** of incoming request data.
- Ensures only the **required/expected data** is passed → helps with both **security** and **validation**.

### What is an Interface?
- Defines the **structure** of an object (its properties and types).
- Helps write **clean, structured, type-safe** code.
- Used for both:
  - **Request data** → via **DTOs**
  - **Response data** → via **Interfaces**

> **Quick distinction:** A DTO shapes data *coming in* (what the client sends you). An interface typically shapes data *going out* or describes your internal data model (what your app actually stores/returns). Both exist purely for type safety — they don't add runtime logic by themselves.

### Example — Putting DTOs & Interfaces together (Customer module)

**Interface (`src/interface/customer.interface.ts`) — describes the stored/returned shape:**
```ts
export interface CustomerInterface {
  id: number;
  name: string;
  age: number;
}
```

**DTO (`src/dto/create-customer.dto.ts`) — describes the incoming request shape:**
```ts
export class CreateCustomerDto {
  name!: string;
  age!: number;
}
```
> Notice the DTO has no `id` — the client shouldn't be allowed to set that themselves. The server generates it. This is the "security + validation" benefit in action: only `name` and `age` are accepted from the request body.

**Service (`customer.service.ts`) — uses the interface for storage/return types, and the DTO as input:**
```ts
import { Injectable } from '@nestjs/common';
import { CreateCustomerDto } from '../dto/create-customer.dto';
import { CustomerInterface } from '../interface/customer.interface';

@Injectable()
export class CustomerService {
  private customers: CustomerInterface[] = [
    { id: 1, name: 'Arsalan', age: 21 },
  ];

  getAllCustomers(): CustomerInterface[] {
    return this.customers;
  }

  addCustomer(createCustomerDto: CreateCustomerDto): CustomerInterface {
    const newCustomer: CustomerInterface = {
      id: Date.now(),           // server generates id, not the client
      ...createCustomerDto,     // spreads only { name, age } from the DTO
    };
    this.customers.push(newCustomer);
    return newCustomer;
  }
}
```

**Controller (`customer.controller.ts`) — `@Body()` types the incoming payload against the DTO:**
```ts
import { Body, Controller, Get, Post } from '@nestjs/common';
import { CustomerService } from './customer.service';
import { CreateCustomerDto } from '../dto/create-customer.dto';

@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Get()
  getCustomers() {
    return this.customerService.getAllCustomers();
  }

  @Post()
  createCustomer(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customerService.addCustomer(createCustomerDto);
  }
}
```

**Module (`customer.module.ts`):**
```ts
import { Module } from '@nestjs/common';
import { CustomerController } from './customer.controller';
import { CustomerService } from './customer.service';

@Module({
  controllers: [CustomerController],
  providers: [CustomerService],
})
export class CustomerModule {}
```

### Flow Recap
1. Client sends `POST /customer` with `{ name, age }` in the body.
2. `@Body()` in the controller types/shapes that payload as `CreateCustomerDto`.
3. Controller passes the DTO straight to `customerService.addCustomer()`.
4. Service builds a full `CustomerInterface` object (adds `id`) and stores/returns it.
5. Response sent back to the client matches the `CustomerInterface` shape.

---

## 13. Interview Question — Why doesn't a DTO alone block extra fields?

**Q: If I define a DTO with only `name` and `age`, and the client sends an extra field like `isAdmin: true`, why doesn't Nest reject it automatically?**

**A:** Because TypeScript types (interfaces, classes-as-types, DTOs) only exist at **compile time**. Once the code is compiled to JavaScript and actually runs, all that type information is stripped away — there's no `CreateCustomerDto` "shape check" happening at runtime by default. The incoming JSON body is just a plain object, and Nest will let whatever properties are on it pass straight through unless you explicitly tell it to validate.

To get **real runtime validation**, you need two extra packages:

- **`class-validator`** — lets you attach validation rules to a DTO's properties using decorators (`@IsString()`, `@IsInt()`, `@IsEmail()`, etc.). At runtime, Nest checks the incoming data against these rules and throws a `400 Bad Request` if it fails.
- **`class-transformer`** — converts (transforms) a plain JavaScript object (the raw JSON body) into an actual **instance of the DTO class**, so that decorators and class methods on it work correctly, and so it can be reliably validated/serialized.

**Install:**
```bash
npm install class-validator class-transformer
```

**Add validation rules to the DTO:**
```ts
// create-customer.dto.ts
import { IsInt, IsString, Min } from 'class-validator';

export class CreateCustomerDto {
  @IsString()
  name!: string;

  @IsInt()
  @Min(0)
  age!: number;
}
```

**Enable validation globally (`main.ts`):**
```ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,              // strips any properties NOT defined in the DTO
      forbidNonWhitelisted: true,   // throws an error instead of silently stripping them
    }),
  );

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

With this in place, sending `{ name: "Arsalan", age: 21, isAdmin: true }` now results in a `400 Bad Request` because `isAdmin` isn't part of the DTO — `whitelist` + `forbidNonWhitelisted` together enforce that only declared fields are allowed.

---

## 14. Pipes

**Definition:** Pipes transform or validate incoming data **before it reaches the route handler**.

- Run right before the data hits the controller method.
- Can be used for validation, data transformation, or custom business rules.
- Can be applied at the **parameter**, **method**, **controller**, or **global** level.
- A custom pipe implements the `PipeTransform` interface, which requires a `transform()` method.

**Generate a custom pipe via CLI:**
```bash
nest g pipe common/pipes/uppercase
```
Creates `uppercase.pipe.ts` inside `src/common/pipes/`.

### Example — Custom Uppercase Pipe

```ts
// common/pipes/uppercase.pipe.ts
import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';

@Injectable()
export class UppercasePipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (typeof value === 'string') {
      return value.toUpperCase();
    }
    return value;
  }
}
```

**Using it on a single parameter:**
```ts
import { Controller, Get, Param } from '@nestjs/common';
import { UppercasePipe } from 'src/common/pipes/uppercase.pipe';

@Controller('product')
export class ProductController {
  @Get(':name')
  getByName(@Param('name', UppercasePipe) name: string) {
    return { name }; // always returned in uppercase
  }
}
```

Nest's built-in pipes (`ParseIntPipe`, `ParseBoolPipe`, `ValidationPipe`, etc.) work the same way — they just implement `transform()` for common cases like converting a string route param into a number, or validating a DTO.

---

## 15. Protecting Routes (Guards)

**Definition:** Restricting access to specific API routes so only authorized users can reach them.

### What are Guards?
- Classes that implement logic to decide whether a request is **allowed or denied**.
- Implement the `CanActivate` interface, which requires a `canActivate()` method returning `true`/`false` (or a Promise/Observable of one).
- Run **before** the route handler executes.
- Common use cases:
  - Authentication & authorization
  - Securing private routes
  - Avoiding duplicated auth checks in every controller
  - Building role-based access control (RBAC)

**Generate a guard via CLI:**
```bash
nest g guard guards/auth
```
Creates `auth.guard.ts` inside `src/guards/`.

### Example — Basic Auth Guard

```ts
// guards/auth/auth.guard.ts
import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }

    // In a real app you'd verify a JWT here instead of just checking existence.
    return true;
  }
}
```

**Applying the guard to a route:**
```ts
import { Controller, Get, Param, UseGuards } from '@nestjs/common';
import { ProductService } from './product.service';
import { AuthGuard } from 'src/guards/auth/auth.guard';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @UseGuards(AuthGuard)          // only requests with a valid auth header reach this route
  getProduct() {
    return this.productService.getAllProducts();
  }

  @Get(':id')                    // no guard — publicly accessible
  getProductById(@Param('id') id: string) {
    return this.productService.getProductById(Number(id));
  }
}
```

---

## 16. Authorization (Role-Based Access Control)

To restrict routes by **role** (e.g. only `admin` can access), you need three pieces:

1. A **`Roles` decorator** — lets you tag a route with which roles are allowed.
2. A **`Role` enum** — defines the valid role values.
3. A **`RolesGuard`** — reads the tagged roles and compares them against the current user's role.

**Generate the guard via CLI:**
```bash
nest g guard guards/roles/roles
```

### `role.enum.ts` — defines allowed roles

```ts
// guards/roles/role.enum.ts
export enum Role {
  User = 'user',
  Admin = 'admin',
}
```

### `roles.decorator.ts` — custom decorator to attach role metadata to a route

```ts
// guards/roles/roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { Role } from './role.enum';

export const ROLES_KEY = 'roles';

export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```
`SetMetadata` attaches custom metadata (here, the list of allowed roles) to a route handler or controller, which the guard can later read back using `Reflector`.

### `roles.guard.ts` — checks the current request's role against the required roles

```ts
// guards/roles/roles.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from './role.enum';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // Reads the roles set by @Roles(), checking both the method and the class
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // No @Roles() decorator on this route => no restriction, allow access
    if (!requiredRoles || requiredRoles.length === 0) return true;

    const request = context
      .switchToHttp()
      .getRequest<{ headers: Record<string, string> }>();

    // In a real app, the role would come from a decoded JWT, not a raw header
    const userRole = request.headers['x-user-role'] as Role;

    return requiredRoles.includes(userRole);
  }
}
```

### Using it on a controller

```ts
// user-roles.controller.ts
import { Controller, Get, UseGuards } from '@nestjs/common';
import { Role } from 'src/guards/roles/role.enum';
import { Roles } from 'src/guards/roles/roles.decorator';
import { RolesGuard } from 'src/guards/roles/roles.guard';

@Controller('user-roles')
export class UserRolesController {
  @Get('admin-data')
  @UseGuards(RolesGuard)
  @Roles(Role.Admin)              // only Role.Admin can access this route
  getAdminData() {
    return { message: 'Only admin can access' };
  }

  @Get('user-data')               // no guard/roles — open to everyone
  getUser() {
    return { message: 'Anyone can access' };
  }
}
```

**How the pieces connect:**
1. `@Roles(Role.Admin)` tags the `admin-data` route with `['admin']` as metadata.
2. `@UseGuards(RolesGuard)` makes `RolesGuard.canActivate()` run before the handler.
3. Inside the guard, `Reflector.getAllAndOverride()` reads back that `['admin']` metadata.
4. The guard compares it against the caller's role (from the `x-user-role` header here, or from a decoded JWT in a real app) and allows/denies accordingly.

> **Tip for interviews:** Guards answer "*is this request allowed at all?*" (auth/authorization), while Pipes answer "*is this data valid/well-formed?*" (validation/transformation) — they solve different problems and both run before the route handler, but in different pipeline stages (guards → pipes → interceptors → handler).

---

## 17. Exception Filters

**Definition:** Exception filters handle errors and exceptions in a **centralized** way — instead of wrapping every controller method in `try/catch`, a filter catches errors thrown anywhere in the request pipeline and formats a consistent error response.

- Help manage app-wide error-handling logic cleanly and consistently.
- Can be applied at the **method**, **controller**, or **global** level.
- The `@Catch()` decorator defines which exception type(s) a filter handles.
  - `@Catch()` with no argument → catches **everything** (all exceptions, not just Nest's `HttpException`).
  - `@Catch(HttpException)` → catches only `HttpException` (and its subclasses like `BadRequestException`, `UnauthorizedException`, etc).
- A filter implements the `ExceptionFilter` interface, which requires a `catch(exception, host)` method.

**Generate a filter via CLI:**
```bash
nest g filter filters/http-exception
```
Creates `http-exception.filter.ts` inside `src/filters/`.

### Example — HTTP Exception Filter

```ts
// filters/http-exception/http-exception.filter.ts
import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
} from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    // ArgumentsHost gives access to the underlying request/response,
    // regardless of the transport (HTTP, WebSockets, gRPC, etc).
    const ctx = host.switchToHttp();
    const response = ctx.getResponse<Response>();
    const request = ctx.getRequest<Request>();
    const status = exception.getStatus();

    response.status(status).json({
      statusCode: status,
      timestamp: new Date().toISOString(),
      path: request.url,
      message: exception.message,
    });
  }
}
```

> **Note:** This filter is typed with `@Catch(HttpException)`, which is safer than a bare `@Catch()` — a bare `@Catch()` would also intercept plain JavaScript errors (e.g. a `TypeError` from a bug), which don't have a `.getStatus()` method and would crash the filter itself. If you want a true catch-all, use `@Catch()` and check `exception instanceof HttpException` before calling `.getStatus()`, otherwise fall back to a generic `500`.

### Applying the filter

```ts
import {
  Controller,
  Get,
  Param,
  ParseIntPipe,
  UseFilters,
} from '@nestjs/common';
import { HttpExceptionFilter } from 'src/filters/http-exception/http-exception.filter';

@Controller('exception')
@UseFilters(HttpExceptionFilter)   // applies to every route in this controller
export class ExceptionController {
  @Get('hello/:id')
  getHello(@Param('id', ParseIntPipe) id: number) {
    return { message: `Your id is ${id}` };
  }
}
```

If `id` isn't a valid integer, `ParseIntPipe` throws a `BadRequestException` automatically — the filter catches it and returns a clean, consistent JSON error shape instead of Nest's default error format.

**Levels of application:**
```ts
@UseFilters(HttpExceptionFilter)          // method-level (on a single route handler)
@Controller() @UseFilters(HttpExceptionFilter)  // controller-level (all routes in the controller)
```
For **global** application (catches exceptions from every controller in the app), register it in `main.ts`:
```ts
app.useGlobalFilters(new HttpExceptionFilter());
```

---

## 18. Middleware

**Definition:** Middleware is a function that runs **before the request reaches the route handler** (and even before guards, in Express-based Nest apps) — it sits at the very front of the request pipeline.

**Common use cases:**
- Logging incoming requests.
- Checking/attaching authentication tokens.
- Transforming the request object.
- Blocking or redirecting a request early.
- Setting response headers.

**Generate middleware via CLI:**
```bash
nest g middleware middlewares/logger
```
Creates `logger.middleware.ts` inside `src/middlewares/`.

### Example — Logger Middleware

```ts
// middlewares/logger/logger.middleware.ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`[${req.method}] - [${req.url}]`);
    next();   // MUST call next() or the request will hang forever
  }
}
```
- Implements `NestMiddleware`, which requires a `use(req, res, next)` method — this is exactly the Express middleware signature, since Nest middleware is Express middleware under the hood.
- Calling `next()` passes control to the next middleware (or the route handler if this is the last one). Forgetting `next()` means the request never resolves.

### Registering middleware (via `AppModule`)

Unlike controllers/services/guards, middleware is **not** applied with a decorator on the route — it's wired up in a module's `configure()` method, which requires the module class to implement `NestModule`.

```ts
// app.module.ts
import { MiddlewareConsumer, Module, NestModule } from '@nestjs/common';
import { LoggerMiddleware } from './middlewares/logger/logger.middleware';
// ...other imports

@Module({
  imports: [/* ... */],
  controllers: [/* ... */],
  providers: [/* ... */],
})
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('*');   // '*' = apply to every route in the app
  }
}
```

**`forRoutes()` can also be scoped**, e.g.:
```ts
consumer.apply(LoggerMiddleware).forRoutes('product');          // only /product routes
consumer.apply(LoggerMiddleware).forRoutes(ProductController);  // only routes in this controller
consumer
  .apply(LoggerMiddleware)
  .exclude('product/health')                                    // skip specific routes
  .forRoutes('*');
```

---

## 19. Middleware vs Guard

A common interview question — both run "before" the handler, but they solve different problems and come from different layers:

| | **Middleware** | **Guard** |
|---|---|---|
| **Origin** | An Express.js concept — Nest just wraps it. | A Nest-specific concept, not available in plain Express. |
| **Purpose** | General-purpose pre-processing: logging, request transformation, setting headers, blocking/redirecting. | Specifically decides **authorization** — is this request allowed to proceed? |
| **Access to Nest context** | No access to Nest's `ExecutionContext` (route handler metadata, decorators, etc). | Has full access to `ExecutionContext`, so it can read decorator metadata (e.g. `@Roles()`) via `Reflector`. |
| **Decorators** | Cannot use Nest decorators inside it. | Can be combined with custom decorators (e.g. `@Roles()`, `@Public()`). |
| **Registration** | Wired up in a module's `configure()` method. | Applied directly on a controller/route via `@UseGuards()`, or globally. |
| **Runs relative to guards** | Runs **before** guards. | Runs **after** middleware, **before** the route handler. |

> **Rule of thumb:** Middleware = "do this for every/many requests regardless of what route it is" (logging, headers). Guard = "should *this specific* request be allowed to reach *this specific* route" (auth/authorization).

---

## 20. Lifecycle Events (Hooks)

**Definition:** Special methods that Nest calls **automatically** at specific points in a module's, service's (provider's), or the whole application's life — from startup to shutdown.

**Why they matter:**
- Run setup code when the app/module/service is initialized (e.g. open a DB connection).
- Run cleanup code when the app/module/service is being destroyed (e.g. close a DB connection, flush logs).
- Useful for: database connections, logging setup, releasing external resources, cron/scheduler teardown, etc.

### The hooks, in the order they actually fire

| Hook | Interface | When it runs |
|---|---|---|
| `onModuleInit()` | `OnModuleInit` | After the host module's dependencies have been resolved, during app startup. |
| `onApplicationBootstrap()` | `OnApplicationBootstrap` | After **all** modules have finished initializing — the whole app is fully wired up. |
| *(app runs and serves requests)* | | |
| `onModuleDestroy()` | `OnModuleDestroy` | When a shutdown signal is received, before the module starts tearing down. |
| `beforeApplicationShutdown()` | `BeforeApplicationShutdown` | After `onModuleDestroy()` across all modules, right before the app actually shuts down. Receives the OS signal (e.g. `SIGTERM`) as an argument. |
| `onApplicationShutdown()` | `OnApplicationShutdown` | The very last hook — called right before the Node process exits. |

> ⚠️ **Important:** The **shutdown** hooks (`onModuleDestroy`, `beforeApplicationShutdown`, `onApplicationShutdown`) only fire if you explicitly enable them with `app.enableShutdownHooks()` in `main.ts` — otherwise Nest skips listening for shutdown signals entirely, for performance reasons.

### Example — Database Service using lifecycle hooks

```ts
// database/database.service.ts
import {
  Injectable,
  OnModuleInit,
  OnApplicationShutdown,
} from '@nestjs/common';

@Injectable()
export class DatabaseService implements OnModuleInit, OnApplicationShutdown {
  private isConnected = false;

  async onModuleInit() {
    // e.g. await this.client.connect();
    this.isConnected = true;
    console.log('Database connected!');
  }

  async onApplicationShutdown(signal?: string) {
    // e.g. await this.client.disconnect();
    this.isConnected = false;
    console.log(`Database disconnected due to app shutdown. Signal: ${signal}`);
  }

  getStatus() {
    return this.isConnected ? 'Connected' : 'Disconnected';
  }
}
```

```ts
// database/database.controller.ts
import { Controller, Get } from '@nestjs/common';
import { DatabaseService } from './database.service';

@Controller('database')
export class DatabaseController {
  constructor(private readonly databaseService: DatabaseService) {}

  @Get('status')
  getStatus() {
    return { status: this.databaseService.getStatus() };
  }
}
```

**Enabling shutdown hooks (`main.ts`):**
```ts
import { NestFactory } from '@nestjs/core';
import { ValidationPipe } from '@nestjs/common';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
    }),
  );

  app.enableShutdownHooks();   // without this, onModuleDestroy/onApplicationShutdown never fire

  await app.listen(process.env.PORT ?? 3000);
}
bootstrap();
```

---

## 21. Environment Variables (`@nestjs/config`)

**Why:** Environment variables store values that **change depending on the environment** — database URLs, API keys, secrets, port numbers — so they're never hardcoded or committed to source control.

**Install:**
```bash
npm install @nestjs/config
```

**Create a `.env` file** at the project root:
```
DATABASE_URL=postgres://user:password@localhost:5432/mydb
PORT=3000
```
> Add `.env` to `.gitignore` — it should never be committed, since it holds secrets.

### Register `ConfigModule` globally

```ts
// app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,   // makes ConfigService available everywhere without re-importing
    }),
    // ...other modules
  ],
})
export class AppModule {}
```

### Injecting `ConfigService` to read values

```ts
// ev/ev.service.ts
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class EvService {
  constructor(private readonly configService: ConfigService) {}

  getDbUrl() {
    // The generic <string> gives you a typed return value instead of `any`
    return this.configService.get<string>('DATABASE_URL');
  }
}
```

```ts
// ev/ev.controller.ts
import { Controller, Get } from '@nestjs/common';
import { EvService } from './ev.service';

@Controller('ev')
export class EvController {
  constructor(private readonly evService: EvService) {}

  @Get()
  getUrl() {
    return this.evService.getDbUrl();
  }
}
```

### Extra: validating required env vars

A common production upgrade is validating that required env vars actually exist at startup, instead of finding out at runtime when something breaks:

```bash
npm install joi
```
```ts
import * as Joi from 'joi';

ConfigModule.forRoot({
  isGlobal: true,
  validationSchema: Joi.object({
    DATABASE_URL: Joi.string().required(),
    PORT: Joi.number().default(3000),
  }),
});
```
If a required variable is missing, the app **fails fast at startup** with a clear error instead of throwing an obscure error deep inside a service later.