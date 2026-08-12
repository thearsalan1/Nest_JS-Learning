# NestJS — Complete Revision Notes

> Beginner-friendly, self-contained notes. Every concept is explained from scratch (assuming zero prior NestJS knowledge), every code block is explained line-by-line where needed, and every major topic ends with an **"Execution Flow"** section showing exactly what happens when a request hits that piece of code.

---

## 1. What is NestJS? (Start Here)

**In one line:** NestJS is a Node.js framework, built on top of Express (or Fastify), that forces your backend code into a clean, organized structure using TypeScript.

**Why does that matter?**
- Plain **Express.js** gives you total freedom — you get a `req`/`res` and can write anything, anywhere. That's flexible but dangerous: on a big project, every developer organizes files differently, and the codebase turns into chaos.
- **NestJS solves this by being opinionated.** It says: "business logic goes in a Service. Routes go in a Controller. Related things get grouped in a Module." Every Nest app looks structurally similar, so any Nest developer can jump into any Nest project and immediately understand where things are.
- Nest is **TypeScript-first**, so you get compile-time type safety, autocomplete, and fewer runtime bugs.
- Under the hood, **Nest still runs on Express** by default — so everything you already know about Express (middleware, `req`/`res`) still applies, but Nest wraps it in structure.

### Installation & Setup

```bash
npm install -g @nestjs/cli
```
Installs the `nest` command **globally**, so it's available in any terminal, in any project, without reinstalling.

```bash
nest new my-nest-project
```
Scaffolds a brand-new Nest app — creates the folder structure, TypeScript config, and boilerplate `AppModule` / `AppController` / `AppService` automatically.

```bash
npm run start        # normal start
npm run start:dev    # dev mode — auto-restarts server on file changes (like nodemon)
```

**Execution Flow (startup):** `nest new` scaffolds files → `npm run start:dev` compiles TypeScript → `main.ts` runs → it boots `AppModule` → Nest reads all controllers/services registered inside modules → server starts listening on a port.

---

## 2. File & Folder Structure

When you `nest new` a project, this is what you get:

| Folder/File | Purpose |
|---|---|
| `dist/` | Compiled JavaScript output (what actually runs in production). Auto-generated — **never edit by hand**. |
| `node_modules/` | All installed npm dependencies. |
| `src/` | **Your actual application code lives here.** This is where you'll spend 99% of your time. |
| `test/` | Test files. |
| `nest-cli.json` | Config file that tells the Nest CLI how to build/generate/run the project. Think of it as the "map" the CLI reads for commands like `nest generate`. |

### Inside `src/` (default files)

| File | Purpose |
|---|---|
| `main.ts` | **Entry point** — the very first file that runs when the app starts. |
| `app.module.ts` | **Root module** — every other module in the app eventually connects back to this one. |
| `app.controller.ts` | Default controller — handles incoming routes. |
| `app.service.ts` | Default service — holds business logic used by the controller. |
| `app.controller.spec.ts` | Auto-generated test file for the controller. |

---

## 3. The Three Core Building Blocks: Controller, Service, Module

Before touching code, understand the mental model. NestJS is built around **three roles**, and almost everything else (guards, pipes, filters) plugs into this basic flow.

### The Restaurant Analogy 🍽️

| Real World | NestJS | Job |
|---|---|---|
| Customer | Client/User | Sends a request ("I want food" / "I want data") |
| Waiter | **Controller** | Takes the order, passes it to the kitchen, brings the food back |
| Kitchen | **Service** | Actually cooks/prepares the thing — the real logic happens here |
| Department | **Module** | The restaurant's section that owns a set of waiters + kitchens for one type of cuisine |

**Flow in words:** Customer orders → Waiter (Controller) doesn't cook anything himself, he just takes the order to the Kitchen (Service) → Kitchen prepares the result → Waiter delivers it back to the Customer.

This maps directly onto: **Client sends HTTP request → Controller receives it → Controller calls Service → Service does the actual work (data access, calculation) → Service returns result → Controller sends response back to client.**

---

## 4. Controllers — "the Receptionist"

**What it is:** A Controller is a class whose only job is to **receive HTTP requests and route them**. It should NOT contain business logic — it just directs traffic.

**Why it exists:** Without a controller layer, your route-handling code and your actual logic would be mixed together in one messy file (this is what plain Express often turns into). Separating them means:
- Clear API endpoint organization
- Business logic (in Services) can be reused/tested without touching HTTP at all
- **Separation of concerns**: routing vs logic are two different jobs, kept in two different places

**Generate one via CLI:**
```bash
nest g controller product
```
This does two things automatically: creates `product.controller.ts` (+ a test file), AND registers it inside the nearest module's `controllers` array — you don't have to manually wire it up.

### Decorators — a quick primer (you'll see these everywhere)
A **decorator** is a special function, always starting with `@`, that attaches **metadata** to a class or method — it tells Nest "treat this thing in a special way."
- `@Controller('product')` → "this class handles routes starting with `/product`"
- `@Get()`, `@Post()` → "this method handles GET / POST requests"

### Example
```ts
import { Controller, Get, Param } from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('product')                 // base route: everything here starts with /product
export class ProductController {
  constructor(private readonly productService: ProductService) {}  // Service is injected here (see DI section)

  @Get()                                // GET /product
  getProduct() {
    return this.productService.getAllProducts();   // controller doesn't compute anything, it just delegates
  }

  @Get(':id')                           // GET /product/5   (":id" is a dynamic route param)
  getProductById(@Param('id') id: string) {         // @Param() pulls the ":id" value out of the URL
    return this.productService.getProductById(Number(id));   // string -> number, since URL params are always strings
  }
}
```

**Execution Flow:** Browser/Postman hits `GET /product/5` → Nest matches it to `getProductById()` → `@Param('id')` extracts `"5"` from the URL → controller converts it to a number and calls `productService.getProductById(5)` → controller just forwards whatever the service returns back to the client as the response.

---

## 5. Services — "the Kitchen"

**What it is:** A Service is a plain TypeScript class marked with `@Injectable()` that holds the **actual business logic** — fetching data, calculations, calling external APIs, etc.

**Why it exists:**
- Keeps logic **out of the controller** so the controller stays thin and readable
- Makes logic **reusable** — multiple controllers can use the same service
- Makes logic **testable** — you can test the service in isolation, with no HTTP involved at all
- Nest's **Dependency Injection (DI)** system manages the lifecycle of services for you (see Section 8)

**Generate one via CLI:**
```bash
nest g service product
```
Creates `product.service.ts` and auto-registers it in the module's `providers` array.

### Example
```ts
import { Injectable } from '@nestjs/common';

@Injectable()                         // tells Nest: "this class can be injected wherever needed"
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

**Execution Flow:** Controller calls `productService.getAllProducts()` → the method runs the actual array logic → returns the data → control goes back up to whichever controller method called it, which then sends it out as the HTTP response.

---

## 6. Modules — "the Department"

**What it is:** A Module is a container class (marked with `@Module()`) that **groups together** the controllers, services, and other providers that belong to one feature.

**Why it exists:** As an app grows to have many features (Products, Customers, Orders...), you don't want everything jammed into one file. A module says "everything related to Product lives together, registered together."

- Every Nest app has **at least one module**: the root `AppModule`.
- Feature modules eventually get imported into `AppModule`, directly or indirectly.

**Generate via CLI:**
```bash
nest g module product
```
Creates `product.module.ts` and auto-imports it into `AppModule`.

**Typical workflow for a new feature:**
1. `nest g module product`
2. `nest g service product` and `nest g controller product` — both auto-register themselves inside `product.module.ts`
3. `product.module.ts` is auto-registered inside `app.module.ts`

```ts
// product.module.ts
import { Module } from '@nestjs/common';
import { ProductController } from './product.controller';
import { ProductService } from './product.service';

@Module({
  controllers: [ProductController],   // routes belonging to this feature
  providers: [ProductService],        // injectable services belonging to this feature
})
export class ProductModule {}
```

**Execution Flow (app boot):** `AppModule` starts → it imports `ProductModule` → Nest reads `ProductModule`'s `controllers` and `providers` arrays → registers `ProductController`'s routes into the app's router → registers `ProductService` into the DI container so it's ready to be injected anywhere it's asked for.

---

## 7. Core Terminology Cheat-Sheet

| Term | Analogy | One-line meaning |
|---|---|---|
| **User (Client)** | Customer | Sends the request |
| **Controller** | Receptionist / Waiter | Receives request, calls the right service, sends response |
| **Service** | Kitchen | Contains the real business logic |
| **Provider** | — | Any injectable, reusable class (services are the most common type of provider) |
| **Module** | Department | Groups controllers + providers of one feature |
| **Dependency Injection** | — | Nest automatically hands you the instances you need — you never do `new SomeService()` yourself |
| **Decorator** | — | `@Something()` — attaches metadata that tells Nest how to treat a class/method |

**Overall Flow Recap:** `Request → Controller → Service → Response`, and everything is registered inside a Module, with modules wired together starting from `AppModule`.

---

## 8. Dependency Injection (DI) — how services "just appear"

**The problem it solves:** Normally in code, if `ProductController` needs `ProductService`, you'd write `new ProductService()` inside the controller. That **tightly couples** them — hard to swap out, hard to mock in tests, and if `ProductService` itself needs other things, you'd have to manually build all of them too.

**What DI does:** You just declare in the constructor "I need a `ProductService`," and Nest's DI container automatically creates (or reuses) the instance and hands it to you. You never write `new` yourself.

**Why it's useful:**
- **Testability** — swap in a fake/mock service during tests instead of the real one
- **Loose coupling** — classes don't need to know how to construct their dependencies
- **Reusability** — the same shared instance can be injected anywhere it's needed

### How it works, step by step

```ts
// product.module.ts
@Module({
  controllers: [ProductController],
  providers: [ProductService],   // Step 1: register the service in this module's DI container
})
export class ProductModule {}
```

```ts
// product.controller.ts
@Controller('product')
export class ProductController {
  // Step 2: ask for it in the constructor — Nest sees the type `ProductService`
  // and automatically injects the shared instance it created in Step 1.
  constructor(private readonly productService: ProductService) {}
}
```

**Execution Flow:** App boots → Nest scans `ProductModule.providers` → creates **one instance** of `ProductService` and stores it in the DI container → Nest scans `ProductController`'s constructor, sees it needs a `ProductService` → injects that same stored instance automatically → from now on, every call to `this.productService.xxx()` inside the controller uses that pre-built instance. You never manually construct it.

---

## 9. API & REST — the request/response vocabulary

**What is an API?** Application Programming Interface — lets two applications talk to each other. It's the bridge between your frontend and backend.

**What is a REST API?** REST (Representational State Transfer) is just a set of **conventions** for how that bridge should behave: stateless, resource-based URLs, and standard HTTP methods for standard actions.

### HTTP Methods = CRUD

| Method | Meaning | Typical use |
|---|---|---|
| **GET** | Read | Fetch data — doesn't change anything |
| **POST** | Create | Send data to create a new resource |
| **PUT** | Update (full) | Replace the *entire* existing resource |
| **PATCH** | Update (partial) | Update only some fields |
| **DELETE** | Delete | Remove a resource |

### Full example — all 5 methods together

**Service:**
```ts
@Injectable()
export class ProductService {
  private products = [
    { id: 1, name: 'Mobile', price: 20000 },
    { id: 2, name: 'Laptop', price: 55000 },
  ];

  findAll() { return this.products; }

  findOne(id: number) { return this.products.find((p) => p.id === id); }

  create(data: { name: string; price: number }) {
    const newProduct = { id: Date.now(), ...data };   // Date.now() used as a quick fake unique id
    this.products.push(newProduct);
    return newProduct;
  }

  update(id: number, data: { name: string; price: number }) {
    const product = this.findOne(id);
    if (product) Object.assign(product, data);   // FULL replace of all editable fields
    return product;
  }

  patch(id: number, data: Partial<{ name: string; price: number }>) {
    const product = this.findOne(id);
    if (product) Object.assign(product, data);   // PARTIAL — only overwrites fields that were sent
    return product;
  }

  remove(id: number) {
    this.products = this.products.filter((p) => p.id !== id);
    return { message: `Product ${id} deleted` };
  }
}
```

**Controller:**
```ts
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()             getAll() { return this.productService.findAll(); }
  @Get(':id')        getOne(@Param('id') id: string) { return this.productService.findOne(Number(id)); }
  @Post()            create(@Body() body: { name: string; price: number }) { return this.productService.create(body); }
  @Put(':id')        update(@Param('id') id: string, @Body() body: { name: string; price: number }) { return this.productService.update(Number(id), body); }
  @Patch(':id')      patch(@Param('id') id: string, @Body() body: Partial<{ name: string; price: number }>) { return this.productService.patch(Number(id), body); }
  @Delete(':id')     remove(@Param('id') id: string) { return this.productService.remove(Number(id)); }
}
```

> `@Body()` pulls the JSON request body sent by the client; `@Param('id')` pulls the value out of the URL path.

**Execution Flow (example: `PATCH /product/1` with body `{ price: 25000 }`):**
Client sends request → Nest matches route to `patch()` in the controller → `@Param('id')` = `"1"`, `@Body()` = `{ price: 25000 }` → controller calls `productService.patch(1, { price: 25000 })` → service finds product with id 1, merges only the `price` field → returns the updated product → controller sends it back as JSON response.

---

## 10. DTOs & Interfaces — shaping your data

These two are easy to confuse. Simple rule: **DTO = shape of data coming IN. Interface = shape of data going OUT / stored internally.**

### DTO (Data Transfer Object)
- A class that defines exactly what fields are allowed in an incoming request (e.g. from the client's `POST` body).
- Purpose: **security + validation** — only the fields you explicitly define are expected/allowed.

### Interface
- Defines the structure of an object — its properties and their types.
- Used to describe your internal data model / what gets returned to the client.
- Both DTOs and interfaces are **compile-time only** — see Section 11 for why that matters.

### Example — Customer feature using both

```ts
// interface/customer.interface.ts — describes the STORED/RETURNED shape
export interface CustomerInterface {
  id: number;
  name: string;
  age: number;
}
```

```ts
// dto/create-customer.dto.ts — describes the INCOMING request shape
export class CreateCustomerDto {
  name!: string;
  age!: number;
}
```
> Notice: the DTO has **no `id`**. The client should never be allowed to set their own id — the server generates it. That's the security benefit in action.

```ts
// customer.service.ts
@Injectable()
export class CustomerService {
  private customers: CustomerInterface[] = [{ id: 1, name: 'Arsalan', age: 21 }];

  getAllCustomers(): CustomerInterface[] { return this.customers; }

  addCustomer(createCustomerDto: CreateCustomerDto): CustomerInterface {
    const newCustomer: CustomerInterface = {
      id: Date.now(),            // server generates the id — NOT the client
      ...createCustomerDto,      // spreads only { name, age } — exactly what the DTO defined
    };
    this.customers.push(newCustomer);
    return newCustomer;
  }
}
```

```ts
// customer.controller.ts
@Controller('customer')
export class CustomerController {
  constructor(private readonly customerService: CustomerService) {}

  @Get()  getCustomers() { return this.customerService.getAllCustomers(); }

  @Post() createCustomer(@Body() createCustomerDto: CreateCustomerDto) {
    return this.customerService.addCustomer(createCustomerDto);
  }
}
```

**Execution Flow:**
1. Client sends `POST /customer` with `{ name, age }` in the body.
2. `@Body()` types that payload as `CreateCustomerDto`.
3. Controller hands the DTO straight to `customerService.addCustomer()`.
4. Service builds a full `CustomerInterface` (adds a generated `id`) and stores it.
5. Response sent back to client matches the `CustomerInterface` shape.

---

## 11. ⭐ Interview Question: Why doesn't a DTO alone block extra fields?

**Q:** If my DTO only defines `name` and `age`, and the client sends `{ name, age, isAdmin: true }`, why doesn't Nest reject the extra `isAdmin` field automatically?

**A:** Because TypeScript types — interfaces, DTO classes-as-types — **only exist at compile time.** Once your code is compiled down to plain JavaScript and actually runs, all that type information is erased. At runtime, the incoming JSON body is just a plain object, and by default Nest lets whatever properties are on it pass straight through — there's no automatic "shape check."

To get **real runtime validation**, you need two extra libraries:
- **`class-validator`** — decorators like `@IsString()`, `@IsInt()`, `@Min()` that attach actual validation rules to a DTO's fields, checked at runtime.
- **`class-transformer`** — converts the raw incoming JSON object into a real instance of your DTO class, so the validation decorators actually have something to check against.

```bash
npm install class-validator class-transformer
```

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

```ts
// main.ts
app.useGlobalPipes(
  new ValidationPipe({
    whitelist: true,              // strips any properties NOT defined in the DTO
    forbidNonWhitelisted: true,   // throws an error instead of silently stripping them
  }),
);
```

**Execution Flow:** Client sends `{ name: "Arsalan", age: 21, isAdmin: true }` → `ValidationPipe` runs before the controller method → it transforms the raw object into a `CreateCustomerDto` instance and checks the `class-validator` rules → because `isAdmin` isn't declared in the DTO and `forbidNonWhitelisted` is on, Nest throws a `400 Bad Request` **before the controller method even runs**.

---

## 12. Pipes — validating/transforming data before it reaches your code

**What it is:** A Pipe runs **right before** a route handler receives its arguments. It can validate the data (reject bad input) or transform it (e.g. string → number, lowercase → uppercase).

**Where it fits in the request pipeline:** `Middleware → Guard → Pipe → Route Handler`

**Built-in pipes you'll use constantly:** `ParseIntPipe`, `ParseBoolPipe`, `ValidationPipe` (used above with DTOs).

**Generate a custom pipe via CLI:**
```bash
nest g pipe common/pipes/uppercase
```

### Example — custom Uppercase Pipe

```ts
// common/pipes/uppercase.pipe.ts
import { PipeTransform, Injectable, ArgumentMetadata } from '@nestjs/common';

@Injectable()
export class UppercasePipe implements PipeTransform {
  transform(value: any, metadata: ArgumentMetadata) {
    if (typeof value === 'string') return value.toUpperCase();
    return value;
  }
}
```

```ts
@Controller('product')
export class ProductController {
  @Get(':name')
  getByName(@Param('name', UppercasePipe) name: string) {
    return { name };   // always returned uppercase
  }
}
```

**Execution Flow:** Client hits `GET /product/mobile` → before `getByName()` runs, Nest passes the raw `"mobile"` value through `UppercasePipe.transform()` → it comes back as `"MOBILE"` → **only then** does `getByName()` actually execute, receiving the already-transformed value.

---

## 13. Guards — protecting routes (Authentication)

**What it is:** A Guard is a class that decides, **before the route handler runs**, whether a request is allowed to proceed or should be blocked.

**Where it fits:** `Middleware → Guard → Pipe → Route Handler` — Guards run after middleware but before pipes/the handler.

**Common uses:** authentication checks, authorization/role checks, avoiding repeating the same auth logic in every controller.

**Generate via CLI:**
```bash
nest g guard guards/auth
```

### Example — basic Auth Guard

```ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';

@Injectable()
export class AuthGuard implements CanActivate {
  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest();
    const authHeader = request.headers['authorization'];

    if (!authHeader) {
      throw new UnauthorizedException('No token provided');
    }
    // In a real app: verify a JWT here instead of just checking it exists.
    return true;
  }
}
```

```ts
@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Get()
  @UseGuards(AuthGuard)              // only requests with an auth header reach this
  getProduct() { return this.productService.getAllProducts(); }

  @Get(':id')                        // no guard — public
  getProductById(@Param('id') id: string) { return this.productService.getProductById(Number(id)); }
}
```

**Execution Flow:** `GET /product` request arrives → Nest sees `@UseGuards(AuthGuard)` on this route → runs `AuthGuard.canActivate()` **before** the handler → if there's no `authorization` header, it throws `UnauthorizedException` and the request never reaches `getProduct()` at all → if the header exists, it returns `true` and the request is allowed through.

---

## 14. Authorization — Role-Based Access Control (RBAC)

Guards handle **authentication** ("who are you?"). RBAC adds **authorization** ("are you *allowed* to do this specific thing?"). It needs three pieces working together:

1. A **`Role` enum** — defines valid role values.
2. A **`Roles` decorator** — tags a route with which roles can access it.
3. A **`RolesGuard`** — reads that tag and compares it to the current user's role.

```ts
// role.enum.ts
export enum Role {
  User = 'user',
  Admin = 'admin',
}
```

```ts
// roles.decorator.ts
import { SetMetadata } from '@nestjs/common';
import { Role } from './role.enum';

export const ROLES_KEY = 'roles';
export const Roles = (...roles: Role[]) => SetMetadata(ROLES_KEY, roles);
```
`SetMetadata` attaches custom metadata to a route — here, the list of allowed roles — which the guard reads back later using `Reflector`.

```ts
// roles.guard.ts
import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { Role } from './role.enum';
import { ROLES_KEY } from './roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<Role[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    if (!requiredRoles || requiredRoles.length === 0) return true;   // no @Roles() = no restriction

    const request = context.switchToHttp().getRequest<{ headers: Record<string, string> }>();
    const userRole = request.headers['x-user-role'] as Role;   // in real app: decode from JWT instead

    return requiredRoles.includes(userRole);
  }
}
```

```ts
@Controller('user-roles')
export class UserRolesController {
  @Get('admin-data')
  @UseGuards(RolesGuard)
  @Roles(Role.Admin)                // only Admin allowed
  getAdminData() { return { message: 'Only admin can access' }; }

  @Get('user-data')                 // open to everyone
  getUser() { return { message: 'Anyone can access' }; }
}
```

**Execution Flow:** `GET /user-roles/admin-data` arrives → `@Roles(Role.Admin)` has already tagged this route with `['admin']` as metadata → `RolesGuard.canActivate()` runs → `Reflector.getAllAndOverride()` reads that `['admin']` tag back → guard checks the caller's `x-user-role` header against it → if it matches `'admin'`, request proceeds to `getAdminData()`; otherwise it's rejected before the handler ever runs.

> **Interview tip:** Guards = "is this request allowed at all?" Pipes = "is this data valid/well-formed?" Different jobs, both run before the handler, in this pipeline order: **Middleware → Guards → Pipes → Interceptors → Handler.**

---

## 15. Exception Filters — centralized error handling

**What it is:** Instead of wrapping every controller method in `try/catch`, an Exception Filter catches errors thrown **anywhere** in the request pipeline and formats one consistent error response for the whole app.

- `@Catch()` (no argument) → catches **everything**, including plain JS errors like `TypeError`.
- `@Catch(HttpException)` → catches only Nest's `HttpException` and its subclasses (`BadRequestException`, `UnauthorizedException`, etc.) — safer, since plain JS errors don't have a `.getStatus()` method and would crash a bare filter.

**Generate via CLI:**
```bash
nest g filter filters/http-exception
```

### Example

```ts
import { ArgumentsHost, Catch, ExceptionFilter, HttpException } from '@nestjs/common';
import { Request, Response } from 'express';

@Catch(HttpException)
export class HttpExceptionFilter implements ExceptionFilter {
  catch(exception: HttpException, host: ArgumentsHost) {
    const ctx = host.switchToHttp();               // ArgumentsHost works across HTTP/WebSockets/gRPC — this narrows to HTTP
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

```ts
@Controller('exception')
@UseFilters(HttpExceptionFilter)     // applies to every route in this controller
export class ExceptionController {
  @Get('hello/:id')
  getHello(@Param('id', ParseIntPipe) id: number) {
    return { message: `Your id is ${id}` };
  }
}
```

**Levels of application:**
- Method-level: `@UseFilters(HttpExceptionFilter)` on one route
- Controller-level: `@UseFilters(HttpExceptionFilter)` on the class
- Global (main.ts): `app.useGlobalFilters(new HttpExceptionFilter());`

**Execution Flow:** Client hits `GET /exception/hello/abc` → `ParseIntPipe` tries to convert `"abc"` to a number, fails, and **throws** `BadRequestException` → because `HttpExceptionFilter` is applied to this controller, it intercepts that thrown exception → formats a clean JSON error `{ statusCode, timestamp, path, message }` → sends that back, instead of Nest's raw default error format.

---

## 16. Middleware — the very front of the pipeline

**What it is:** A function that runs **before the request reaches anything else** — even before Guards, in Express-based Nest apps. It's plain Express middleware, which Nest wraps.

**Common uses:** logging requests, attaching/checking auth tokens early, transforming the request, setting response headers, blocking/redirecting early.

**Generate via CLI:**
```bash
nest g middleware middlewares/logger
```

### Example

```ts
import { Injectable, NestMiddleware } from '@nestjs/common';
import { Request, Response, NextFunction } from 'express';

@Injectable()
export class LoggerMiddleware implements NestMiddleware {
  use(req: Request, res: Response, next: NextFunction) {
    console.log(`[${req.method}] - [${req.url}]`);
    next();   // MUST call this or the request hangs forever
  }
}
```

**Registration** — middleware is NOT applied with a decorator on a route; it's wired up inside a module's `configure()` method (the module must implement `NestModule`):

```ts
// app.module.ts
export class AppModule implements NestModule {
  configure(consumer: MiddlewareConsumer) {
    consumer
      .apply(LoggerMiddleware)
      .forRoutes('*');   // '*' = every route in the app
  }
}
```

Can also be scoped:
```ts
consumer.apply(LoggerMiddleware).forRoutes('product');            // only /product routes
consumer.apply(LoggerMiddleware).forRoutes(ProductController);    // only routes in this controller
consumer.apply(LoggerMiddleware).exclude('product/health').forRoutes('*');   // skip specific routes
```

**Execution Flow:** Any request comes in → `LoggerMiddleware.use()` runs first, logs the method+URL → calls `next()` → request continues on to Guards → Pipes → the route Handler.

---

## 17. Middleware vs Guard — common interview question

| | **Middleware** | **Guard** |
|---|---|---|
| **Origin** | Express concept, Nest just wraps it | Nest-specific concept |
| **Purpose** | General pre-processing: logging, headers, transforming requests | Specifically decides authorization: is this request *allowed*? |
| **Access to Nest context** | No access to `ExecutionContext`/decorator metadata | Full access — can read `@Roles()` etc. via `Reflector` |
| **Registration** | Module's `configure()` method | `@UseGuards()` on route/controller, or globally |
| **Runs relative to the other** | Runs **before** guards | Runs **after** middleware, before the handler |

> **Rule of thumb:** Middleware = "do this for every/many requests, no matter what route" (logging, headers). Guard = "should *this specific* request reach *this specific* route" (auth/authorization).

---

## 18. Lifecycle Hooks — running code at startup/shutdown

**What it is:** Special methods Nest calls automatically at specific points in a module's/service's/app's life — useful for setup (open DB connection) and cleanup (close DB connection, flush logs).

### The hooks, in the order they actually fire

| Hook | Interface | Fires when |
|---|---|---|
| `onModuleInit()` | `OnModuleInit` | After this module's dependencies are resolved, during startup |
| `onApplicationBootstrap()` | `OnApplicationBootstrap` | After **all** modules have finished initializing |
| *(app runs normally, serving requests)* | | |
| `onModuleDestroy()` | `OnModuleDestroy` | On shutdown signal, before this module tears down |
| `beforeApplicationShutdown()` | `BeforeApplicationShutdown` | After all `onModuleDestroy()` hooks, right before app shuts down (receives the OS signal, e.g. `SIGTERM`) |
| `onApplicationShutdown()` | `OnApplicationShutdown` | The very last hook, right before the Node process exits |

> ⚠️ Shutdown hooks (`onModuleDestroy`, `beforeApplicationShutdown`, `onApplicationShutdown`) only fire if you explicitly call `app.enableShutdownHooks()` in `main.ts` — otherwise Nest skips listening for shutdown signals for performance reasons.

### Example — DB service using hooks

```ts
@Injectable()
export class DatabaseService implements OnModuleInit, OnApplicationShutdown {
  private isConnected = false;

  async onModuleInit() {
    this.isConnected = true;
    console.log('Database connected!');
  }

  async onApplicationShutdown(signal?: string) {
    this.isConnected = false;
    console.log(`Database disconnected. Signal: ${signal}`);
  }

  getStatus() { return this.isConnected ? 'Connected' : 'Disconnected'; }
}
```

```ts
// main.ts
const app = await NestFactory.create(AppModule);
app.enableShutdownHooks();   // required, or shutdown hooks never fire
await app.listen(process.env.PORT ?? 3000);
```

**Execution Flow:** App starts → Nest resolves `DatabaseService`'s dependencies → `onModuleInit()` fires, connection is "opened" → app runs normally → OS sends `SIGTERM` (e.g. server restart/deploy) → since `enableShutdownHooks()` was called, Nest catches this → `onModuleDestroy()` → `beforeApplicationShutdown()` → `onApplicationShutdown()` fires last, connection is "closed" → process exits cleanly.

---

## 19. Environment Variables (`@nestjs/config`)

**Why:** Values that change per environment — DB URLs, API keys, ports — should never be hardcoded or committed to source control. Environment variables solve this.

```bash
npm install @nestjs/config
```

**`.env` file at project root** (add `.env` to `.gitignore` — never commit secrets):
```
DATABASE_URL=postgres://user:password@localhost:5432/mydb
PORT=3000
```

### Register `ConfigModule` globally

```ts
// app.module.ts
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),   // makes ConfigService available everywhere, no re-importing
  ],
})
export class AppModule {}
```

### Reading values via `ConfigService`

```ts
@Injectable()
export class EvService {
  constructor(private readonly configService: ConfigService) {}

  getDbUrl() {
    return this.configService.get<string>('DATABASE_URL');   // <string> gives a typed return instead of `any`
  }
}
```

### Bonus: validating required env vars at startup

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

**Execution Flow:** App boots → `ConfigModule.forRoot()` reads `.env` and (if configured) validates it against the Joi schema → if a required var is missing, the app **fails immediately at startup** with a clear error, instead of crashing later deep inside some service → if valid, `ConfigService` becomes available for injection anywhere, and `configService.get('KEY')` reads the value on demand.

---

## 20. MongoDB + Mongoose in NestJS

### What is MongoDB? (from scratch)
- **NoSQL** = "Not Only SQL" — stores data in **flexible** formats instead of rigid rows/columns.
- No fixed schema and no tables required (unlike MySQL/Postgres).
- Used for fast, scalable applications where data shape can evolve.

### What is MongoDB specifically?
- Stores data in a **JSON-like format** (technically BSON, binary JSON).
- Very popular with JS/Node.js apps because **JSON in, JSON out** — no translation layer needed.
- **Document-based**, not table-based: each "row" is a self-contained JSON-like document.
- Integrates into Nest via **Mongoose**, an ODM (Object Data Modeling) library that adds structure/validation on top of MongoDB's flexibility.
- Schema can be changed anytime, and there's fast development since fields aren't as strictly locked down as SQL.

### Install & connect

```bash
npm install @nestjs/mongoose mongoose @nestjs/config
```

```ts
// app.module.ts — connecting to MongoDB Atlas via Mongoose
imports: [
  ConfigModule.forRoot(),
  MongooseModule.forRoot(process.env.MONGO_URI!),   // reads the connection string from .env
],
```

### Creating a Schema

**What is a Schema here?** It's the structure of the data that actually gets stored in the database — think of it as MongoDB's version of a table definition, but flexible.

**Workflow:** inside a feature's module folder, create a schema file.

```ts
// student.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

export type StudentDocument = Student & Document;   // combines your fields + Mongoose's internal Document type (_id, save(), etc.)

@Schema({ timestamps: true })                        // auto-adds createdAt / updatedAt fields
export class Student {
  @Prop({ required: true })
  name!: string;

  @Prop({ required: true })
  age!: number;

  @Prop()
  email?: number;   // optional field (no `required`)
}

export const StudentSchema = SchemaFactory.createForClass(Student);   // converts the class into an actual Mongoose schema
```

**Register it inside the module:**
```ts
// student.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { Student, StudentSchema } from './student.schema';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: Student.name, schema: StudentSchema }]),
    // this makes the Student model injectable inside this module's services
  ],
})
export class StudentModule {}
```

**Execution Flow (schema registration):** App boots → `MongooseModule.forRoot()` connects to the Atlas cluster using the URI from `.env` → `MongooseModule.forFeature()` inside `StudentModule` registers the `Student` schema as a usable **Model** inside Mongoose → that model becomes injectable anywhere inside this module via `@InjectModel(Student.name)`.

### CRUD Operations — POST (Create)

```ts
// student.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Student, StudentDocument } from './student.schema';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,   // injects the Mongoose model for Student
  ) {}

  async createStudent(data: Partial<Student>): Promise<Student> {
    const newStudent = new this.studentModel(data);   // creates a new Mongoose document instance in memory
    return newStudent.save();                          // actually writes it to MongoDB
  }
}
```

```ts
// student.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { StudentService } from './student.service';
import { Student } from './student.schema';

@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  async createStudent(@Body() data: Partial<Student>) {
    return this.studentService.createStudent(data);
  }
}
```

**Execution Flow:** Client sends `POST /student` with `{ name, age }` in the body → controller's `createStudent()` receives it via `@Body()` → calls `studentService.createStudent(data)` → service builds a new Mongoose document with `new this.studentModel(data)` → `.save()` sends an insert command to MongoDB → MongoDB returns the saved document (now including `_id` and `timestamps`) → that flows back up through the service → controller → out as the HTTP response.

### CRUD Operations — GET (Read)

```ts
// student.service.ts (extended)
async getAllStudents(): Promise<Student[]> {
  return this.studentModel.find().exec();          // fetch all documents in the collection
}

async getStudent(id: string): Promise<Student | null> {
  const student = this.studentModel.findById(id).exec();   // fetch one document by its Mongo _id
  return student;
}
```

```ts
// student.controller.ts (extended)
import { Body, Controller, Get, Param, Post } from '@nestjs/common';

@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  async createStudent(@Body() data: Partial<Student>) {
    return this.studentService.createStudent(data);
  }

  @Get()
  async getAllStudents() {
    return this.studentService.getAllStudents();
  }

  @Get(':id')
  async getStudentById(@Param('id') id: string) {
    return this.studentService.getStudent(id);
  }
}
```

**Execution Flow (`GET /student/64f...`):** Client requests a specific student by Mongo `_id` → route matches `getStudentById()` → `@Param('id')` extracts the id string from the URL → controller calls `studentService.getStudent(id)` → service calls `this.studentModel.findById(id).exec()` → Mongoose queries MongoDB for a document with that `_id` → returns the matching document (or `null` if not found) → sent back to the client as JSON.

> `.exec()` turns a Mongoose query into a proper Promise — without it, you technically get a "thenable" that behaves like a promise but isn't a true one, which can matter for error stack traces and chaining. Best practice: always call `.exec()`.

### CRUD Operations — PUT (Full Update) vs PATCH (Partial Update)

This is where a lot of confusion happens, so let's slow down here.

**The key fact:** `this.studentModel.findByIdAndUpdate(id, data, { new: true })` — **by default** — does a **partial merge**. It only touches the fields present in `data`; anything you don't send stays untouched in the database. That default behavior is exactly what **PATCH** needs.

So if you use that same plain version for **PUT**, it's technically wrong — PUT is supposed to mean *"replace the whole resource,"* so any field the client leaves out should be wiped/reset, not silently preserved. To get true "full replace" behavior in Mongoose, you need `{ overwrite: true }`, which tells MongoDB to swap out the entire document instead of merging fields.

```ts
// student.service.ts

// ✅ Correct for PUT — full replace
async updateCompleteStu(id: string, data: Partial<Student>): Promise<Student | null> {
  // Plain findByIdAndUpdate WITHOUT overwrite would just merge — wrong for PUT.
  const updated = await this.studentModel.findByIdAndUpdate(
    id,
    {
      name: data.name ?? null,     // explicitly set to null if the client didn't send it —
      age: data.age ?? null,       // this is what "full replace" actually means: whatever
      email: data.email ?? null,   // isn't sent gets cleared, not left as-is.
    },
    { overwrite: true, new: true },  // overwrite: true = replace the ENTIRE document
  );
  return updated;
}

// ✅ Correct for PATCH — partial merge (this is the DEFAULT Mongoose behavior)
async updateStudent(id: string, data: Partial<Student>): Promise<Student | null> {
  return this.studentModel.findByIdAndUpdate(id, data, { new: true }).exec();
  // No `overwrite` here — only the fields present in `data` get changed.
  // Fields the client didn't send are left completely alone.
}
```

```ts
// student.controller.ts

@Put(':id')                                 // PUT → full replace → use the overwrite version
async updateFullStu(@Param('id') id: string, @Body() data: Partial<Student>) {
  return this.studentService.updateCompleteStu(id, data);
}

@Patch(':id')                               // PATCH → partial update → use the plain (non-overwrite) version
async patchStu(@Param('id') id: string, @Body() data: Partial<Student>) {
  return this.studentService.updateStudent(id, data);
}
```

> **⭐ Interview note — "Why did PUT and PATCH look the same, and why was the overwrite version 'correct' only for PUT?"**
> In the raw draft, both `@Put()` and `@Patch()` were wired to call the *same* `updateCompleteStu()` (the overwrite version). That's a bug: pointing **PATCH** at the overwrite method means a partial update request would accidentally **wipe out** any field the client didn't include (since `overwrite: true` replaces the whole document). The fix is what's shown above — **two separate service methods**: the `overwrite: true` version is only correct for PUT (because PUT's whole contract is "replace everything"), while PATCH must keep using plain `findByIdAndUpdate` without `overwrite`, so it only touches the fields actually sent.

**Execution Flow (`PUT /student/64f...` with body `{ name: "New Name" }`, no `age`/`email` sent):** Request arrives → `updateFullStu()` receives `id` + partial body → calls `updateCompleteStu()` → since `age`/`email` weren't sent, `data.age ?? null` and `data.email ?? null` resolve to `null` → `overwrite: true` tells MongoDB to replace the *entire* document with `{ name: "New Name", age: null, email: null }` → the student's old age/email are gone. **This is correct PUT behavior** — the client was expected to send the full resource.

**Execution Flow (`PATCH /student/64f...` with body `{ name: "New Name" }`, no `age`/`email` sent):** Request arrives → `patchStu()` receives `id` + partial body → calls `updateStudent()` → plain `findByIdAndUpdate(id, { name: "New Name" }, { new: true })` → only `name` changes in the database; `age` and `email` are left exactly as they were. **This is correct PATCH behavior.**

### CRUD Operations — DELETE

```ts
// student.service.ts
async deleteStudent(id: string): Promise<Student | null> {
  return this.studentModel.findByIdAndDelete(id);
}
```

```ts
// student.controller.ts
@Delete(':id')
async deleteStudent(@Param('id') id: string) {
  return this.studentService.deleteStudent(id);
}
```

**Execution Flow:** Client sends `DELETE /student/64f...` → controller extracts `id` from the URL → calls `studentService.deleteStudent(id)` → `findByIdAndDelete()` removes the matching document from MongoDB and returns it (or `null` if nothing matched) → that (now-deleted) document, or `null`, is sent back as confirmation to the client.

---

## 21. Data Relationships in MongoDB

**What this means:** How documents in different (or the same) collections connect to and reference each other — MongoDB's equivalent of "foreign keys" in SQL, except it's optional and flexible, not enforced by the database itself.

There are two fundamentally different strategies: **Embedding** and **Referencing**.

### Embedding — storing related data *inside* the same document

```ts
// Example shape stored in MongoDB:
{
  name: "Mohd Arsalan",
  address: { street: "Tarin Tikli", city: "Shahjahanpur" }   // address lives INSIDE the user document
}
```

| | |
|---|---|
| **Advantages** | Fast data retrieval — one query gets everything, no joins needed. Simple for small, tightly-coupled data. |
| **Disadvantages** | The document keeps growing in size as embedded data grows. Harder to update the embedded data independently (you're always rewriting part of the parent document). |

### Referencing — storing related data in *separate* documents, linked by ID

```ts
// Two separate documents, linked by an ObjectId:
{ _id: "user1", name: "Mohd Arsalan", addressId: "addr1" }
{ _id: "addr1", street: "Tarin Tikli", city: "Shahjahanpur" }
```

| | |
|---|---|
| **Advantages** | Keeps individual documents small. Easy to update and manage large or frequently-changing related data independently. |
| **Disadvantages** | Requires extra queries (or a `.populate()` "join") to pull the related data back together. |

### The Three Relationship Types

| Type | Meaning | Typical example |
|---|---|---|
| **One-to-One** | One document relates to exactly one other document | User ↔ Address |
| **One-to-Many** | One document relates to many documents of another type | User ↔ Posts (one user writes many posts) |
| **Many-to-Many** | Many documents relate to many documents of another type | Students ↔ Courses (many students take many courses) |

### ⭐ When to use what — Embedding vs Referencing, and which relationship type

This is the actual decision-making skill (and a common interview question), so here's the practical rule of thumb:

- **Embed when:** the related data is small, bounded in size (won't keep growing forever), almost always read together with the parent, and rarely needs to be queried on its own.
  - Example: **User ↔ Address** (One-to-One) — an address is small, tightly bound to one user, and you basically never need to query "all addresses" independently. **Embed it.**
- **Reference when:** the related data is large, unbounded (could grow to thousands of records), needs to be queried/updated independently of the parent, or is **shared across multiple parents**.
  - Example: **User ↔ Posts** (One-to-Many) — if a user could have thousands of posts, embedding would make the user document balloon in size. **Reference it** (store posts in their own collection with a `userId` field, or an array of post IDs).
  - Example: **Students ↔ Courses** (Many-to-Many) — a course has many students and a student takes many courses; this data is inherently shared and needs independent querying from both sides. **Always reference** — usually via an array of ObjectIds on one (or both) sides, or a separate "join" collection, combined with `.populate()`.
- **Rule of thumb in one line:** *small + always-read-together + not shared* → embed. *large + independently-queried + shared* → reference.

### ⚠️ Correction — clarifying "Embedding" vs true "Referencing" code

The example below is commonly mislabeled as a "reference" example, but the code actually demonstrates **embedding** — the full `Address` object is stored directly inside the `User` document, not linked by an ID. It's still a great example, just worth naming correctly:

```ts
// address.schema.ts
import { Prop, Schema } from '@nestjs/mongoose';

@Schema()
export class Address {
  @Prop()
  street!: string;

  @Prop()
  city!: string;
}
```

```ts
// user.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Address } from './address.schema';

@Schema()
export class User extends Document {
  @Prop()
  name!: string;

  @Prop({ type: Address })       // <- this embeds the full Address object inside User
  address!: Address;
}

export const UserSchema = SchemaFactory.createForClass(User);
```

```ts
// user.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { UserController } from './user.controller';
import { UserService } from './user.service';
import { User, UserSchema } from './schemas/user.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: User.name, schema: UserSchema }])],
  controllers: [UserController],
  providers: [UserService],
})
export class UserModule {}
```

```ts
// user.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { User } from './schemas/user.schema';

@Injectable()
export class UserService {
  constructor(@InjectModel(User.name) private userModel: Model<User>) {}

  async createUser(): Promise<User> {
    const user = new this.userModel({
      name: 'Mohd Arsalan',
      address: { street: 'Tarin Tikli', city: 'Shahjahanpur' },   // embedded directly, no separate save() needed for address
    });
    return user.save();
  }

  async findAll(): Promise<User[]> {
    return this.userModel.find().exec();
  }
}
```

```ts
// user.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { UserService } from './user.service';

@Controller('user')
export class UserController {
  constructor(private readonly UserService: UserService) {}

  @Get()
  getUsers() { return this.UserService.findAll(); }

  @Post()
  create() { return this.UserService.createUser(); }
}
```

**Execution Flow (embedding, `POST /user`):** Request arrives → `createUser()` builds a new `User` document, passing the `address` object directly as a nested field → `.save()` writes **one single document** to MongoDB, with the address data physically stored inside it → no second collection, no linking, no extra query needed to read the address back later — `findAll()` returns users with their addresses already attached.

**What true Referencing would look like instead** (for contrast — e.g. if `Address` were its own collection):

```ts
// user.schema.ts — TRUE reference version
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class User extends Document {
  @Prop()
  name!: string;

  @Prop({ type: Types.ObjectId, ref: 'Address' })   // stores only the ID, and tells Mongoose which model it points to
  address!: Types.ObjectId;
}
```

```ts
// to actually pull the linked address data back, you'd call .populate():
async findAllWithAddress(): Promise<User[]> {
  return this.userModel.find().populate('address').exec();
  // .populate('address') runs a second lookup behind the scenes and swaps the raw ObjectId
  // for the full Address document in the result — this is Mongoose's version of a SQL JOIN.
}
```

**Execution Flow (true referencing, with `.populate()`):** `find()` first fetches `User` documents, each containing just an `address` **ObjectId** (not the full address) → because `.populate('address')` is chained on, Mongoose runs a **second query** behind the scenes against the `Address` collection, matching each stored ObjectId → it swaps the raw ID out for the full `Address` object in the final result → without `.populate()`, you'd just get the bare ObjectId and have to manually query for the address yourself.

### Worked Example — One-to-One via Referencing (Employee ↔ Profile)

```ts
// profile.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Profile extends Document {
  @Prop()
  age!: number;

  @Prop()
  qualification!: string;
}

export const ProfileSchema = SchemaFactory.createForClass(Profile);
```

```ts
// employee.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Schema as MongooseSchema } from 'mongoose';
import { Profile } from './profile.schema';

@Schema()
export class Employee extends Document {
  @Prop()
  name!: string;                         // note: use lowercase `string` (the TS primitive type), not `String` (the JS wrapper object) — both compile, but `string` is the correct TypeScript convention

  @Prop({ type: MongooseSchema.Types.ObjectId, ref: 'Profile' })   // stores only Profile's _id, tagged as pointing to the 'Profile' model
  profile!: Profile;
}

export const employeeSchema = SchemaFactory.createForClass(Employee);
```
> `Schema.Types.ObjectId` (aliased here as `MongooseSchema` to avoid clashing with Nest's own `@Schema()` decorator) is the correct way to declare "this field holds an ObjectId" *inside a schema definition* — different from `mongoose.Types.ObjectId`, which is used to actually *construct* an ObjectId value elsewhere in your code.

```ts
// employee.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { EmployeeService } from './employee.service';
import { EmployeeController } from './employee.controller';
import { Employee, employeeSchema } from './schema/employee.schema';
import { Profile, ProfileSchema } from './schema/profile.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Employee.name, schema: employeeSchema },
      { name: Profile.name, schema: ProfileSchema },   // BOTH models need registering — Employee references Profile, so Profile's model must exist in this module too
    ]),
  ],
  providers: [EmployeeService],
  controllers: [EmployeeController],
})
export class EmployeeModule {}
```

```ts
// employee.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Employee } from './schema/employee.schema';
import { Profile } from './schema/profile.schema';

@Injectable()
export class EmployeeService {
  constructor(
    @InjectModel(Employee.name) private readonly employeeModel: Model<Employee>,
    @InjectModel(Profile.name) private readonly profileModel: Model<Profile>,
  ) {}

  async createEmployee(): Promise<Employee> {
    const profile = await new this.profileModel({
      age: 20,
      qualification: 'Bachelors',
    }).save();                                      // save the Profile FIRST, so we get its generated _id back

    const employee = new this.employeeModel({        // NOTE: no `await` here — `new this.employeeModel(...)` builds the
      name: 'Arsalan',                                // document instance in memory synchronously; it's NOT a promise,
      profile: profile._id,                           // so `await`-ing it (as the raw draft did) is misleading, even
    });                                                // though it doesn't break anything.

    return employee.save();                          // THIS is the actual database write — always call .save() to persist
  }

  async findAll(): Promise<Employee[]> {
    return this.employeeModel.find().populate('profile').exec();
    // ⚠️ .populate() takes the SCHEMA FIELD NAME, not the model name.
    // The field on Employee is `profile` (lowercase), so it must be .populate('profile') — NOT .populate('Profile').
    // Passing the wrong name silently does nothing: you'd just get the raw ObjectId back, un-populated.
  }
}
```

```ts
// employee.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { EmployeeService } from './employee.service';

@Controller('employee')
export class EmployeeController {
  constructor(private readonly employeeService: EmployeeService) {}

  @Post()
  createEmployee() { return this.employeeService.createEmployee(); }

  @Get()
  getEmp() { return this.employeeService.findAll(); }
}
```

**Execution Flow (`POST /employee`):** Request arrives → `createEmployee()` runs → **first** a `Profile` document is created and saved (MongoDB assigns it an `_id`) → **then** an `Employee` document is built, storing only that `profile._id` (not the whole profile object) → `.save()` writes the Employee document → response returns the saved Employee, with `profile` currently shown as just a raw ObjectId (since no `.populate()` was used here).

**Execution Flow (`GET /employee`):** `findAll()` runs `find().populate('profile')` → Mongoose first fetches all Employee documents → for each one, it takes the stored `profile` ObjectId, runs a second query against the `Profile` collection, and swaps the ObjectId out for the full `Profile` object → the final JSON response shows each employee with their complete profile data nested in, not just an ID.

---

### Worked Example — One-to-Many via Embedding (Product ↔ Tags)

Use embedding here because tags are small, simple, always read together with the product, and not independently queried or shared across products.

```ts
// tag.schema.ts
import { Prop, Schema } from '@nestjs/mongoose';

@Schema()
export class Tag {
  @Prop()
  name!: string;
}
```

```ts
// product.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';
import { Tag } from './tag.schema';

@Schema()
export class Product extends Document {
  @Prop()
  title!: string;

  @Prop({ type: [Tag] })      // an ARRAY of embedded Tag sub-documents, stored directly inside Product
  tags!: Tag[];
}

export const ProductSchema = SchemaFactory.createForClass(Product);
```

```ts
// product.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { ProductService } from './product.service';
import { ProductController } from './product.controller';
import { Product, ProductSchema } from './schema/product.schema';

@Module({
  imports: [MongooseModule.forFeature([{ name: Product.name, schema: ProductSchema }])],
  providers: [ProductService],
  controllers: [ProductController],
})
export class ProductModule {}
```

```ts
// product.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Product } from './schema/product.schema';

@Injectable()
export class ProductService {
  constructor(@InjectModel(Product.name) private readonly productModel: Model<Product>) {}

  async createProduct(): Promise<Product> {
    const product = new this.productModel({
      title: 'Laptop',
      tags: [{ name: 'Lenovo' }, { name: 'Mobile' }, { name: 'Laptop' }, { name: 'price' }],
      // all four tags are embedded directly — no separate save(), no separate collection at all
    });
    return product.save();
  }

  async getAllProducts(): Promise<Product[]> {
    return this.productModel.find().exec();   // no .populate() needed — the tags are already physically inside each product
  }
}
```

```ts
// product.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { ProductService } from './product.service';

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @Post()
  async create() { return this.productService.createProduct(); }

  @Get()
  async getProducts() { return this.productService.getAllProducts(); }
}
```

**Execution Flow (`POST /product`):** Request arrives → `createProduct()` builds one `Product` document containing a `tags` array of plain sub-objects → `.save()` writes it as a **single** document — the tags never exist as their own collection or documents → `getAllProducts()` later just does a plain `find()`, and every product already comes back with its tags attached, no extra query required.

---

### Worked Example — One-to-Many via Referencing (Library ↔ Books)

Use referencing here because a library could hold **many** books, books might need to be queried/updated independently (e.g. "find this book across all libraries"), and the collection could grow large and unbounded.

```ts
// book.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Book extends Document {
  @Prop()
  title!: string;

  @Prop()
  author!: string;
}

export const bookSchema = SchemaFactory.createForClass(Book);
```

```ts
// library.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class Library extends Document {
  @Prop()
  name!: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Book' }] })   // an ARRAY of ObjectIds, each pointing to a Book document
  books!: Types.ObjectId[];
}

export const LibrarySchema = SchemaFactory.createForClass(Library);
```

```ts
// library.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { LiberaryService } from './liberary.service';
import { LiberaryController } from './liberary.controller';
import { Library, LibrarySchema } from './schema/liberary.schema';
import { Book, bookSchema } from './schema/book.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Library.name, schema: LibrarySchema },
      { name: Book.name, schema: bookSchema },   // Book must be registered here too, since Library references it
    ]),
  ],
  providers: [LiberaryService],
  controllers: [LiberaryController],
})
export class LiberaryModule {}
```

```ts
// liberary.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Book } from './schema/book.schema';
import { Library } from './schema/liberary.schema';

@Injectable()
export class LiberaryService {
  constructor(
    @InjectModel(Book.name) private bookModel: Model<Book>,
    @InjectModel(Library.name) private libraryModel: Model<Library>,
  ) {}

  async createLibrary(): Promise<Library> {
    const book1 = await this.bookModel.create({ title: 'Js', author: 'Mohd Arsalan' });
    const book2 = await this.bookModel.create({ title: 'Css', author: 'Azka' });
    // .create() is a shortcut that does `new Model(data).save()` in one step — same end result as the Employee example above.

    const library = await this.libraryModel.create({
      name: 'Central Library',
      books: [book1._id, book2._id],     // store only the two books' ObjectIds
    });
    return library;   // .create() already saved it — no need to call .save() again (the raw draft's extra `.save()` here would actually error, since .create() resolves to a saved document, not something you re-save through a fresh service call chain)
  }

  async getLibraries(): Promise<Library[]> {
    return this.libraryModel.find().populate('books').exec();
    // ⚠️ Field name on Library is `books` (plural) — so it must be .populate('books'), NOT .populate('book').
    // Using the wrong name here is a very easy typo to make and silently returns un-populated ObjectIds.
  }
}
```

```ts
// liberary.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { LiberaryService } from './liberary.service';

@Controller('liberary')
export class LiberaryController {
  constructor(private readonly librarysService: LiberaryService) {}

  @Post()
  async create() { return this.librarysService.createLibrary(); }

  @Get()
  async getLibraries() { return this.librarysService.getLibraries(); }
}
```

**Execution Flow (`POST /liberary`):** Request arrives → two `Book` documents are created and saved independently, each getting their own `_id` → a `Library` document is then created, storing just those two `_id`s in its `books` array → three separate documents now exist in two separate collections, linked only by ID.

**Execution Flow (`GET /liberary`):** `find().populate('books')` → Mongoose fetches all `Library` documents (each with a `books` array of raw ObjectIds) → runs a second query against the `Book` collection for every ID in every library's array → replaces each ObjectId with the full `Book` document in the response.

---

### Worked Example — Many-to-Many via Referencing (Students ↔ Courses)

**⭐ "Why don't we use embedding for Many-to-Many?"**

Because in a true M2M relationship, **both sides have many of each other, and the data is shared across many parents** — embedding would force you to duplicate the same information over and over:
- If you embedded each student's full data inside every course they're enrolled in, and also embedded each course's full data inside every student who takes it, then a single change (e.g. a course gets renamed) would mean hunting down and updating **every student document** that had that course embedded — a classic **update-anomaly** problem.
- A popular course could have thousands of enrolled students. Embedding all of them directly inside the course document would make it balloon in size — and MongoDB documents have a hard **16MB size limit** per document, so this doesn't scale.
- Referencing keeps each document small and lets both sides be queried/updated independently, with `.populate()` doing the "join" only when you actually need the combined data.

So Many-to-Many **always uses referencing** — typically an array of ObjectIds on one or both sides.

```ts
// course.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document } from 'mongoose';

@Schema()
export class Course extends Document {
  @Prop()
  title!: string;
}

export const CourseSchema = SchemaFactory.createForClass(Course);
```

```ts
// student.schema.ts
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { Document, Types } from 'mongoose';

@Schema()
export class Student extends Document {
  @Prop()
  name!: string;

  @Prop({ type: [{ type: Types.ObjectId, ref: 'Course' }] })   // array of Course IDs this student is enrolled in
  courses!: Types.ObjectId[];
}

export const StudentSchema = SchemaFactory.createForClass(Student);
```

```ts
// student.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { StudentService } from './student.service';
import { StudentController } from './student.controller';
import { Student, StudentSchema } from './schema/student.schema';
import { Course, CourseSchema } from './schema/course.schema';

@Module({
  imports: [
    MongooseModule.forFeature([
      { name: Student.name, schema: StudentSchema },
      { name: Course.name, schema: CourseSchema },
    ]),
  ],
  providers: [StudentService],
  controllers: [StudentController],
})
export class StudentModule {}
```

```ts
// student.service.ts
import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { Student } from './schema/student.schema';
import { Course } from './schema/course.schema';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<Student>,
    @InjectModel(Course.name) private courseModel: Model<Course>,
  ) {}

  async enrollStudent(): Promise<Student> {
    const course1 = await this.courseModel.create({ title: 'DSA' });
    const course2 = await this.courseModel.create({ title: 'NestJS' });

    return this.studentModel.create({
      name: 'Arsalan',
      courses: [course1._id, course2._id],   // this one student links to two courses
    });
    // Note: the reverse link (Course -> Students) isn't automatically created just by doing this.
    // If you also need "find all students in this course" without scanning every student,
    // you'd add a matching `students: Types.ObjectId[]` array on the Course schema too,
    // and push this student's _id onto it here as well — that's the "both sides" part of M2M referencing.

  }

  async getStudentsWithCourses(): Promise<Student[]> {
    return this.studentModel.find().populate('courses').exec();
  }
}
```

```ts
// student.controller.ts
import { Controller, Get, Post } from '@nestjs/common';
import { StudentService } from './student.service';

@Controller('student-courses')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Post()
  async enroll() { return this.studentService.enrollStudent(); }

  @Get()
  async getAll() { return this.studentService.getStudentsWithCourses(); }
}
```

**Execution Flow (`POST /student-courses`):** Request arrives → two `Course` documents are created independently in the `Course` collection → a `Student` document is created, storing an array of both course `_id`s → three total documents, two collections, linked purely by ObjectId references on the student's side.

**Execution Flow (`GET /student-courses`):** `find().populate('courses')` → fetches all `Student` documents (each holding a `courses` array of raw ObjectIds) → runs a second query against the `Course` collection to resolve every ID in every student's array → returns each student with their full list of enrolled `Course` objects nested in, instead of bare IDs.

---

## 22. PostgreSQL + TypeORM in NestJS

Everything so far (Section 20–21) used **MongoDB** — a NoSQL, document-based database. This section covers the other major path: a **SQL, relational** database (PostgreSQL) using an ORM (TypeORM). Understanding both matters because they solve the same problem — persisting data — with fundamentally different philosophies, and interviewers love asking "when would you pick one over the other?"

### What is PostgreSQL? (from scratch)

**PostgreSQL ("Postgres")** is a powerful, open-source **relational database**. "Relational" means data is stored in **tables**, made up of **rows** and **columns**, and you interact with it using **SQL** (Structured Query Language).

This is a fundamentally different model from MongoDB:

| | MongoDB (NoSQL) | PostgreSQL (SQL) |
|---|---|---|
| Storage unit | Document (JSON-like) | Row, inside a Table |
| Schema | Flexible — can change anytime, fields aren't strictly enforced | **Fixed** — every column has a defined type, enforced by the database itself |
| Relationships | Optional, app-managed (embedding/referencing, `.populate()`) | Built-in, database-enforced (foreign keys, joins) |
| Query language | Mongoose methods (`.find()`, `.populate()`) | SQL (`SELECT`, `JOIN`, `WHERE`) |

**Why Postgres is trusted for serious, structured data:** it's known for **stability, performance, and data integrity** — specifically because it's **ACID-compliant**:
- **A**tomicity — a transaction either fully completes or fully fails; no half-done writes.
- **C**onsistency — the database always moves from one valid state to another (constraints, foreign keys, etc. are enforced).
- **I**solation — concurrent transactions don't interfere with each other.
- **D**urability — once a transaction is committed, it survives even a crash.

This matters most for data where correctness is critical — banking, inventory counts, anything with money or strict business rules — which is why relational databases remain the default choice for that kind of data, even in a NoSQL-heavy world.

### Why use Postgres?

- **Free and open-source** — no licensing cost, huge community.
- Handles **complex queries, joins, transactions, and indexing** natively and efficiently — things that require extra application-level work in MongoDB.
- **Scalable and secure** — used at every scale, from small startups to large enterprises.
- Widely adopted — meaning strong tooling, documentation, and hiring pool familiarity.

### The "power move" — Postgres supports SQL *and* NoSQL-style data

Postgres isn't purely rigid. It has a `JSON`/`JSONB` column type, which lets you store a flexible, schema-less JSON blob **inside** an otherwise strict relational table. That means you get:
- The **relational** guarantees (foreign keys, joins, ACID transactions) for your core structured data.
- The **flexibility** of a NoSQL-style document for any part of your data that genuinely doesn't have a fixed shape (e.g. user preferences, dynamic metadata).

This hybrid ability is a big reason Postgres is often chosen over MySQL for modern applications.

### What is TypeORM?

**TypeORM** is an **ORM (Object-Relational Mapper)** for TypeScript/JavaScript. Its job is to let you interact with a SQL database using **TypeScript classes and objects**, instead of writing raw SQL strings by hand.

- It connects your NestJS app to PostgreSQL and lets you write **OOP-style code**: you define a table as a **class**, decorated with metadata, and TypeORM translates your method calls (`.save()`, `.find()`, etc.) into the actual SQL behind the scenes.
- This is conceptually the exact same idea as **Mongoose was for MongoDB** — Mongoose maps JS classes to MongoDB documents; TypeORM maps JS classes to Postgres tables. If Section 20 made sense to you, TypeORM will feel very familiar.

### Setup — step by step

1. **Create the Nest app** (same as always): `nest new my-project`
2. **Get a Postgres database.** You need an actual running Postgres instance somewhere. A common, easy route mentioned here: **Supabase** (a popular open-source alternative to Firebase) — it gives you a hosted Postgres database for free. From your Supabase project, copy the **"session pooler"** connection string and add it to your `.env` file (same idea as `MONGO_URI` from Section 19).
3. **Install the required packages:**
```bash
npm install @nestjs/config @nestjs/typeorm typeorm pg
```
   - `@nestjs/typeorm` — Nest's wrapper/integration around TypeORM.
   - `typeorm` — the actual ORM library.
   - `pg` — the low-level PostgreSQL driver that TypeORM uses under the hood to actually talk to Postgres.

4. **Create a module for your feature**, and inside it, create an **entity file** — TypeORM's equivalent of a Mongoose schema file.

### Entities — the TypeORM equivalent of a Schema

**What is an Entity?** A class, decorated with `@Entity()`, that represents one **table**. Each property decorated with `@Column()` becomes a **column** in that table.

```ts
// user.entity.ts
import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity()                              // marks this class as a database table (defaults to table name "user")
export class User {
  @PrimaryGeneratedColumn()            // auto-incrementing primary key column ("id" — TypeORM's equivalent of Mongo's _id)
  id!: number;

  @Column()                            // a regular table column, type inferred from the TS type (string -> varchar/text)
  name!: string;
}
```

**Registering the entity in its module:**
```ts
// user.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { User } from './user.entity';

@Module({
  imports: [TypeOrmModule.forFeature([User])],   // makes this entity's Repository injectable inside this module
})
export class UserModule {}
```

**Connecting to the database — root setup in `AppModule`:**
```ts
// app.module.ts
import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { UserModule } from './user/user.module';

@Module({
  imports: [
    ConfigModule.forRoot(),                    // loads .env, same as the MongoDB setup in Section 19
    TypeOrmModule.forRoot({
      type: 'postgres',
      url: process.env.DATABASE_URL,           // the Supabase (or any Postgres) connection string
      autoLoadEntities: true,                  // automatically picks up every entity registered via forFeature() across the app — no need to manually list them all here
      synchronize: true,                       // auto-creates/updates tables to match your entity classes — see warning below
    }),
    UserModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

> ⚠️ **`synchronize: true` warning:** this tells TypeORM to automatically alter your actual database tables to match whatever your entity classes currently look like — incredibly convenient in development (change a class, table updates itself, no manual SQL needed), but **dangerous in production**: it can silently drop columns or lose data if an entity changes unexpectedly. Production apps typically turn this off and use TypeORM's **migrations** system instead, which requires explicit, reviewable steps to change the schema.

### CRUD Operations — the Repository pattern

TypeORM gives every entity a **Repository** — an object with built-in methods (`find`, `save`, `update`, `delete`, etc.) for that specific table. You inject it with `@InjectRepository(Entity)`, the TypeORM equivalent of Mongoose's `@InjectModel()`.

#### CREATE

```ts
// employees.entity.ts
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class Employee {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  position!: string;

  @Column()
  department!: string;
}
```

```ts
// employees.module.ts
import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { EmployeesService } from './employees.service';
import { EmployeesController } from './employees.controller';
import { Employee } from './employees.entity';

@Module({
  imports: [TypeOrmModule.forFeature([Employee])],
  providers: [EmployeesService],
  controllers: [EmployeesController],
})
export class EmployeesModule {}
```

```ts
// employees.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Employee } from './employees.entity';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee) private employeeRepository: Repository<Employee>,
  ) {}

  async create(employeeData: Partial<Employee>): Promise<Employee> {
    const employee = this.employeeRepository.create(employeeData);   // builds an Employee INSTANCE in memory — does NOT touch the database yet
    return this.employeeRepository.save(employee);                  // THIS actually runs the INSERT SQL and persists it
  }
}
```
> This is the exact same two-step pattern as Mongoose's `new this.studentModel(data)` + `.save()` from Section 20 — `repository.create()` just builds the object shape, `repository.save()` is what actually writes to the database.

```ts
// employees.controller.ts
import { Body, Controller, Post } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { Employee } from './employees.entity';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeeService: EmployeesService) {}

  @Post()
  async createEmployee(@Body() body: Partial<Employee>): Promise<Employee> {
    return this.employeeService.create(body);
  }
}
```

**Execution Flow (`POST /employees`):** Client sends `{ name, position, department }` → controller passes it to `create()` → `repository.create(data)` builds an in-memory `Employee` object (no `id` yet) → `repository.save(employee)` runs the actual `INSERT INTO employee (...) VALUES (...)` SQL → Postgres assigns the auto-incrementing `id` → the fully saved entity (now including `id`) is returned to the client.

#### READ (with a correction on route param typing)

```ts
// employees.service.ts (extended)
import { Injectable, NotFoundException } from '@nestjs/common';

async get(): Promise<Employee[]> {
  return this.employeeRepository.find();          // SELECT * FROM employee — fetch everything
}

async getById(id: number): Promise<Employee> {
  const employee = await this.employeeRepository.findOneBy({ id });   // SELECT * FROM employee WHERE id = $1
  if (!employee) {
    throw new NotFoundException(`Employee with Id: ${id} not found`);
  }
  return employee;
}
```

```ts
// employees.controller.ts (extended)
import { Body, Controller, Get, Param, ParseIntPipe, Post } from '@nestjs/common';

@Get()
async findAll(): Promise<Employee[]> {
  return this.employeeService.get();
}

@Get(':id')
async getById(@Param('id', ParseIntPipe) id: number): Promise<Employee> {
  return this.employeeService.getById(id);
}
```

> **⭐ Correction — "why `@Param('id') id: number` alone isn't actually safe":** Just writing `id: number` as the TypeScript type does **not** convert anything at runtime — same lesson as the DTO/interface point back in Section 11: TypeScript types vanish once compiled. Every value coming out of a URL is *always* a raw **string**, no matter what you annotate it as. Without `ParseIntPipe`, `id` is really still `"5"` (a string) at runtime, despite what the type claims — and passing a string where the database expects a number can cause subtle bugs or query mismatches. Adding `ParseIntPipe` (as shown above) is what actually performs the string → number conversion **before** the controller method runs, making the `number` type annotation true at runtime, not just on paper.

**Execution Flow (`GET /employees/5`):** Request arrives → `ParseIntPipe` converts the raw `"5"` from the URL into the actual number `5` *before* `getById()` runs → controller calls `employeeService.getById(5)` → `findOneBy({ id: 5 })` runs `SELECT * FROM employee WHERE id = 5 LIMIT 1` → if nothing comes back, `NotFoundException` is thrown, which Nest automatically turns into a `404` response with the given message → if found, the employee is returned as JSON.

---

### UPDATE — two different approaches, and when to use each

TypeORM gives you two distinct ways to update a row, and they behave differently — worth knowing both for interviews.

**Approach 1 — `repository.update()`: direct, no fetch needed**
Runs an `UPDATE` SQL statement directly against the database, based on a criteria object, without first loading the row into memory.

```ts
async updateEmployee(id: number, data: Partial<Employee>): Promise<Employee> {
  const result = await this.employeeRepository.update({ id }, data);
  // `result` is an UpdateResult (metadata like affected row count) — NOT the updated entity itself.

  if (result.affected === 0) {
    throw new NotFoundException(`Employee with Id: ${id} not found`);
  }

  return this.getById(id);   // fetch the fresh row afterward if you want to return the updated entity to the client
}
```
- **Fast** — one query, no extra fetch (unless you want to return the updated row, like above).
- Behaves like a **PATCH**: only the fields present in `data` are changed in the SQL `UPDATE ... SET` clause — other columns are left untouched. (This is the SQL-world equivalent of Mongoose's default `findByIdAndUpdate` merge behavior from Section 20.)
- Downside: doesn't run entity-level hooks/listeners, and doesn't validate that the row existed *before* running the update — you have to check `result.affected` yourself.

**Approach 2 — fetch, mutate, then `save()`: entity-aware**
Loads the actual entity first, changes its properties in memory, then saves it back.

```ts
async updateEmployeeFull(id: number, data: Partial<Employee>): Promise<Employee> {
  const employee = await this.employeeRepository.findOneBy({ id });
  if (!employee) {
    throw new NotFoundException(`Employee with Id: ${id} not found`);
  }

  Object.assign(employee, data);          // merge new data onto the existing entity instance in memory
  return this.employeeRepository.save(employee);   // save() sees the entity already HAS an id, so it runs an UPDATE instead of an INSERT
}
```
- Slightly slower (two queries: a `SELECT` then an `UPDATE`), but you get to work with — and validate against — the actual current entity before saving.
- `repository.save()` is smart: if the entity object already has its primary key set (because it was fetched from the DB), TypeORM knows to run an `UPDATE`; if not, it runs an `INSERT`. This dual behavior is exactly why `save()` is used for both create and update in TypeORM.

```ts
// employees.controller.ts (extended)
import { Patch } from '@nestjs/common';

@Patch(':id')
async update(@Param('id', ParseIntPipe) id: number, @Body() body: Partial<Employee>): Promise<Employee> {
  return this.employeeService.updateEmployee(id, body);
}
```

**Execution Flow (`PATCH /employees/5` with `{ position: "Senior Developer" }`):** Request arrives → `ParseIntPipe` converts `id` to `5` → `updateEmployee(5, { position: "Senior Developer" })` runs → `repository.update({ id: 5 }, { position: "Senior Developer" })` executes `UPDATE employee SET position = 'Senior Developer' WHERE id = 5` → only that one column changes; `name` and `department` are untouched → the fresh row is fetched and returned to the client.

---

### DELETE — two different approaches here too

**Approach 1 — `repository.delete()`: direct, no fetch needed**
```ts
async deleteEmployee(id: number): Promise<{ message: string }> {
  const result = await this.employeeRepository.delete({ id });   // runs DELETE FROM employee WHERE id = $1 directly

  if (result.affected === 0) {
    throw new NotFoundException(`Employee with Id: ${id} not found`);
  }
  return { message: `Employee ${id} deleted` };
}
```
- One query, fast, doesn't need the entity loaded first.
- Like `update()`, it returns a `DeleteResult` (metadata, not the deleted entity) — so check `result.affected` to know whether anything was actually deleted.

**Approach 2 — fetch, then `remove()`: entity-aware**
```ts
async deleteEmployeeEntity(id: number): Promise<Employee> {
  const employee = await this.employeeRepository.findOneBy({ id });
  if (!employee) {
    throw new NotFoundException(`Employee with Id: ${id} not found`);
  }
  return this.employeeRepository.remove(employee);   // needs an actual entity instance, not just an id
}
```
- Needed if you rely on TypeORM's entity lifecycle hooks (`@BeforeRemove()`, etc.) or cascading deletes to related entities — those only fire when TypeORM has the actual entity object to work with, not just a raw `WHERE id = ...` criteria.

```ts
// employees.controller.ts (extended)
import { Delete } from '@nestjs/common';

@Delete(':id')
async remove(@Param('id', ParseIntPipe) id: number) {
  return this.employeeService.deleteEmployee(id);
}
```

**Execution Flow (`DELETE /employees/5`):** Request arrives → `id` parsed to `5` → `deleteEmployee(5)` runs `repository.delete({ id: 5 })` → Postgres executes `DELETE FROM employee WHERE id = 5` → `result.affected` tells us whether a row was actually removed → confirmation message sent back.

---

### FILTERING / QUERYING — going beyond "get all" or "get by id"

Real apps almost never just do `find()` with nothing — you usually need to filter, search, sort, and paginate. TypeORM's `find()` accepts a rich options object for exactly this.

```ts
import { Like, In, Between, MoreThan, Not } from 'typeorm';

// 1. Simple equality filter — WHERE department = 'Engineering'
async findByDepartment(department: string): Promise<Employee[]> {
  return this.employeeRepository.find({ where: { department } });
}

// 2. Partial text search — WHERE name ILIKE '%ars%'  (Like is case-sensitive by default in Postgres, ILIKE variants exist too)
async searchByName(query: string): Promise<Employee[]> {
  return this.employeeRepository.find({ where: { name: Like(`%${query}%`) } });
}

// 3. Multiple allowed values — WHERE department IN ('Engineering', 'Design')
async findByDepartments(departments: string[]): Promise<Employee[]> {
  return this.employeeRepository.find({ where: { department: In(departments) } });
}

// 4. Combining conditions — WHERE department = 'Engineering' AND position != 'Intern'
async findSeniorEngineers(): Promise<Employee[]> {
  return this.employeeRepository.find({
    where: { department: 'Engineering', position: Not('Intern') },
  });
}

// 5. Sorting + pagination — ORDER BY name ASC LIMIT 10 OFFSET 20  (page 3, 10 per page)
async paginate(page: number, limit: number): Promise<Employee[]> {
  return this.employeeRepository.find({
    order: { name: 'ASC' },
    skip: (page - 1) * limit,   // how many rows to skip
    take: limit,                // how many rows to return
  });
}
```

> **`Like`, `In`, `Between`, `MoreThan`, `Not`, etc.** are TypeORM's built-in **FindOperators** — special helper functions that build the right SQL comparison operator for you, so you don't have to hand-write raw SQL for common cases. For anything more complex than these options object filters can express (multi-table joins, subqueries, raw aggregate functions), TypeORM also provides a full **QueryBuilder** API (`this.employeeRepository.createQueryBuilder(...)`), which lets you construct arbitrarily complex SQL fluently — a more advanced topic, but good to know it exists once these simpler filters aren't enough.

**Execution Flow (example: `GET /employees?department=Engineering&page=2`):** Controller reads the query params → calls `findByDepartment('Engineering')` (or a combined paginate + filter method) → TypeORM translates the `where`/`skip`/`take`/`order` options into a single SQL `SELECT ... WHERE department = 'Engineering' ORDER BY name ASC LIMIT 10 OFFSET 10` → Postgres runs it and returns only the matching, sorted, paginated rows → those rows are returned as the JSON response.

---

---

### QueryBuilder — for when `find()` options aren't enough

The `find({ where: {...} })` style covers most day-to-day cases, but it has real limits: it can't do **aggregations** (`COUNT`, `AVG`, `GROUP BY`), can't cleanly express **joins across relations** with custom projections, and gets awkward when filters are **conditionally optional**. For all of that, TypeORM gives you `createQueryBuilder()` — a fluent, chainable API that builds real SQL for you, piece by piece, while still protecting you from SQL injection via parameter binding.

#### Scenario A — "Show me each department, how many employees are in it, but only departments with more than 2 employees, sorted by headcount"

**Why `find()` can't do this:** `find()` fetches rows from a single table and applies `WHERE`/`ORDER BY`/`LIMIT` — it has no concept of `GROUP BY`, aggregate functions like `COUNT()`, or a `HAVING` clause to filter on that aggregate. This requires a real SQL join + aggregation.

**First, a proper relation is needed.** So far `department` was just a plain string column on `Employee`. To actually `JOIN`, we need a real relational link — a separate `Department` table, connected via TypeORM's `@OneToMany` / `@ManyToOne` decorators (the SQL-world equivalent of Mongoose referencing from Section 21, but enforced by the database itself via a foreign key):

```ts
// department.entity.ts
import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Employee } from './employees.entity';

@Entity()
export class Department {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @OneToMany(() => Employee, (employee) => employee.department)   // "one Department has many Employees" — this side doesn't create a column, it's just the reverse-lookup
  employees!: Employee[];
}
```

```ts
// employees.entity.ts — updated to use a real relation instead of a plain string column
import { Entity, PrimaryGeneratedColumn, Column, ManyToOne } from 'typeorm';
import { Department } from './department.entity';

@Entity()
export class Employee {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column()
  position!: string;

  @ManyToOne(() => Department, (department) => department.employees)   // "many Employees belong to one Department" — THIS side creates the actual foreign key column
  department!: Department;
}
```
> **How to read this:** `@ManyToOne` goes on the "many" side (many employees → one department) and is what actually creates a `departmentId` foreign-key column in the `employee` table. `@OneToMany` goes on the "one" side and doesn't create a column at all — it just tells TypeORM "you can look up an array of employees from here," powered by that same foreign key from the other side.

**The QueryBuilder query itself:**

```ts
// department.service.ts
import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Department } from './department.entity';

@Injectable()
export class DepartmentService {
  constructor(
    @InjectRepository(Department) private departmentRepository: Repository<Department>,
  ) {}

  async getDepartmentHeadcounts() {
    return this.departmentRepository
      .createQueryBuilder('department')                       // start building a query, aliasing the Department table as "department"
      .leftJoin('department.employees', 'employee')            // JOIN using the relation defined above, aliasing the joined Employee rows as "employee"
      .select('department.name', 'departmentName')             // pick which column ends up in the result, and rename it
      .addSelect('COUNT(employee.id)', 'employeeCount')        // add an aggregate column — COUNT() of matched employees per department
      .groupBy('department.id')                                // required whenever you mix a plain column with an aggregate function
      .having('COUNT(employee.id) > :min', { min: 2 })          // filter on the AGGREGATE result — this is what WHERE cannot do
      .orderBy('"employeeCount"', 'DESC')                       // sort by the computed column
      .getRawMany();                                            // returns plain objects (not full Department entities), since we selected custom/aggregate columns
  }
}
```

```ts
// department.controller.ts
import { Controller, Get } from '@nestjs/common';
import { DepartmentService } from './department.service';

@Controller('departments')
export class DepartmentController {
  constructor(private readonly departmentService: DepartmentService) {}

  @Get('headcounts')
  async getHeadcounts() {
    return this.departmentService.getDepartmentHeadcounts();
  }
}
```

**Line-by-line, what SQL this actually becomes:**
```sql
SELECT department.name AS "departmentName", COUNT(employee.id) AS "employeeCount"
FROM department department
LEFT JOIN employee employee ON employee."departmentId" = department.id
GROUP BY department.id
HAVING COUNT(employee.id) > 2
ORDER BY "employeeCount" DESC
```
Every chained method maps to exactly one clause of that SQL — that's the whole point of QueryBuilder: it's a **fluent, type-checked way to build SQL**, instead of concatenating raw strings yourself.

> **`getRawMany()` vs `getMany()`:** Use `getMany()` when your query still maps cleanly onto full entity objects (e.g. plain filters/joins that return actual `Employee` rows). Use `getRawMany()` (as above) whenever you've selected custom or aggregated columns that don't correspond to a real entity shape — you get plain `{ departmentName, employeeCount }` objects back instead. (`getOne()`/`getRawOne()` are the single-result equivalents; `getManyAndCount()` returns both the rows and a total count in one call — handy for paginated list endpoints that also need to show "X results total".)

**Execution Flow (`GET /departments/headcounts`):** Request arrives → `getDepartmentHeadcounts()` runs → QueryBuilder assembles the SQL shown above → Postgres executes the join + aggregation + `HAVING` filter + sort in a single round trip → the raw result rows (`{ departmentName, employeeCount }` pairs) are returned directly as JSON — no post-processing needed in JavaScript.

---

#### Scenario B — "Search employees where department, position, and a name search are all *optional* — only apply a filter if that param was actually sent"

**Why this is awkward with `find()`:** you'd have to conditionally build up a `where` object piece by piece before passing it in, and combining that cleanly with `ILIKE`-style partial text search alongside exact-match filters gets messy fast. QueryBuilder handles this naturally because you can just **conditionally chain `.andWhere()` calls**.

```ts
// employees.service.ts (extended)
async searchEmployees(filters: {
  department?: string;
  position?: string;
  search?: string;
}): Promise<Employee[]> {
  const query = this.employeeRepository.createQueryBuilder('employee');

  if (filters.department) {
    query.andWhere('employee.department = :department', { department: filters.department });
    // ":department" is a named parameter — TypeORM safely substitutes the real value in,
    // which is what protects this from SQL injection (never string-concatenate user input directly into SQL).
  }

  if (filters.position) {
    query.andWhere('employee.position = :position', { position: filters.position });
  }

  if (filters.search) {
    query.andWhere('employee.name ILIKE :search', { search: `%${filters.search}%` });
    // ILIKE = Postgres's case-INsensitive version of LIKE — good for user-facing search boxes.
  }

  return query.getMany();   // plain Employee entities come back here, since no custom/aggregate columns were selected
}
```

```ts
// employees.controller.ts (extended)
import { Query } from '@nestjs/common';

@Get('search')
async search(
  @Query('department') department?: string,
  @Query('position') position?: string,
  @Query('search') search?: string,
) {
  return this.employeeService.searchEmployees({ department, position, search });
}
```
> `@Query()` pulls values out of the URL's **query string** (e.g. `?department=Engineering&search=ars`) — different from `@Param()`, which pulls values out of the URL **path** (`:id`). All three are optional here (`?` in the type), since the endpoint should work with zero, one, two, or all three filters applied.

**Execution Flow (`GET /employees/search?department=Engineering&search=ars`):** Request arrives → `@Query()` extracts `department: "Engineering"`, `position: undefined`, `search: "ars"` → `searchEmployees()` runs → since `filters.department` and `filters.search` are truthy, **two** `.andWhere()` clauses get chained on (the `position` check is skipped since it's `undefined`) → the final SQL is effectively `SELECT * FROM employee WHERE department = 'Engineering' AND name ILIKE '%ars%'` → matching rows are returned as full `Employee` entities.

---

## 23. Authentication, Authorization & JWT

### Authentication vs Authorization — the two words everyone mixes up

These sound similar but answer completely different questions:

| | **Authentication** | **Authorization** |
|---|---|---|
| **Question it answers** | "Who are you?" | "What are you *allowed* to do?" |
| **What it checks** | Verifies your identity — are you really who you claim to be? | Checks your permissions — given that we know who you are, can you access *this specific thing*? |
| **Real-world example** | Logging into Gmail with your email + password | Once logged in, whether you're allowed to view/edit a specific shared document |
| **Happens** | First — you must be authenticated before authorization can mean anything | Second — always happens *after* authentication has confirmed identity |

> This is the exact same authentication-vs-authorization split covered back in Section 13–14 (`AuthGuard` = authentication, `RolesGuard`/RBAC = authorization) — JWT is simply the **mechanism** commonly used to carry authenticated identity around.

### What is JWT (JSON Web Token)?

A **JWT** is a compact, URL-safe token used to securely transmit information — most commonly, "this user is authenticated, and here's who they are" — between a client and a server, in a way the server can cryptographically trust without needing to look anything up in a database on every single request.

### How does it actually work?

A JWT is just a string made of **three parts joined by dots**: `header.payload.signature`

1. **Header** — a small JSON object saying which algorithm was used to sign the token (e.g. `HS256`) and that it's a JWT. Base64url-encoded.
2. **Payload** — a JSON object holding the actual **claims**: data about the user, e.g. `{ sub: "user123", email: "a@b.com", iat: 1699999999, exp: 1700003599 }` (`sub` = subject/user id, `iat` = issued-at, `exp` = expiry). Also just base64url-encoded — **not encrypted**, so anyone can decode and read it. Never put secrets (passwords, etc.) in the payload.
3. **Signature** — the header and payload are combined and run through a cryptographic hash (HMAC-SHA256 in the common case) using a **secret key that only the server knows**. This produces the signature.

**The trust mechanism, step by step:**
- When a user logs in successfully, the server creates a JWT and **signs it** with its secret key, then hands it to the client.
- The client stores this token (e.g. in memory, localStorage, or a cookie) and sends it back on every subsequent request, usually in an `Authorization: Bearer <token>` header.
- On each request, the server **re-computes** the signature from the received header+payload using its secret key, and compares it against the signature that's actually in the token.
- If they match, the server knows two things for certain: **(1)** this token was genuinely issued by it (nobody could have forged the signature without the secret key), and **(2)** the payload hasn't been tampered with (any change to the payload would produce a different signature).
- This is what makes JWT **stateless**: the server doesn't need to store any session data in a database to know "this request is from user X" — the proof travels inside the token itself.

There are two common ways to use JWTs in a NestJS app, and both are shown below: **(A)** verifying a token that was issued by someone else (like Supabase's auth system), and **(B)** issuing and managing your own JWTs entirely yourself.

---

### Approach A — Verifying an externally-issued JWT (Supabase)

Here, you're not handling signup/login yourself at all — a service like **Supabase** handles user accounts and issues JWTs on its own. Your NestJS app's only job is to **verify** that an incoming token is a genuine, unexpired Supabase-issued token.

```bash
npm install jsonwebtoken
```

Add Supabase's JWT secret to `.env` (found under the JWT Keys / "legacy" section of your Supabase project settings):
```
SUPABASE_JWT_SECRET=your-supabase-jwt-secret
```

```ts
// supabase-auth.guard.ts
import { CanActivate, ExecutionContext, Injectable, UnauthorizedException } from '@nestjs/common';
import { Observable } from 'rxjs';
import * as jwt from 'jsonwebtoken';
import { Request } from 'express';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class SupabaseAuthGuard implements CanActivate {
  constructor(private configService: ConfigService) {}

  canActivate(context: ExecutionContext): boolean | Promise<boolean> | Observable<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const authHeader = request.headers['authorization'];

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      throw new UnauthorizedException('No token provided');
    }

    const token = authHeader.split(' ')[1];    // "Bearer <token>" -> just the token part
    const jwtSecret = this.configService.get<string>('SUPABASE_JWT_SECRET');

    if (!jwtSecret) {
      throw new UnauthorizedException('JWT secret not found');
    }

    try {
      const decoded = jwt.verify(token, jwtSecret);   // throws if the signature is invalid or the token has expired
      request['user'] = decoded;                       // attach the decoded payload onto the request, so later handlers can read req.user
      return true;
    } catch (error) {
      throw new UnauthorizedException('Invalid token');
    }
  }
}
```

```ts
// employees.controller.ts (protecting a route with it)
import { Body, Controller, Get, Post, UseGuards } from '@nestjs/common';
import { EmployeesService } from './employees.service';
import { Employee } from './employees.entity';
import { SupabaseAuthGuard } from 'src/auth/supabase-auth/supabase-auth.guard';

@Controller('employees')
export class EmployeesController {
  constructor(private readonly employeeService: EmployeesService) {}

  @Post()
  async createEmployee(@Body() body: Partial<Employee>): Promise<Employee> {
    return this.employeeService.create(body);
  }

  @UseGuards(SupabaseAuthGuard)    // only requests with a valid Supabase JWT reach this
  @Get()
  async findAll(): Promise<Employee[]> {
    return this.employeeService.get();
  }
}
```

**Execution Flow (`GET /employees` with a valid Supabase session token):** Request arrives with `Authorization: Bearer <token>` → `SupabaseAuthGuard.canActivate()` runs before the handler → extracts the raw token string → `jwt.verify()` recomputes the signature using `SUPABASE_JWT_SECRET` and checks it matches, and that the token hasn't expired → on success, the decoded payload (user info) is attached to `request['user']` and the guard returns `true` → the request proceeds to `findAll()` → if verification fails for any reason (bad signature, expired, malformed), `UnauthorizedException` is thrown and the handler never runs.

---

### Approach B — Issuing and managing your own JWTs (Passport + MongoDB)

Here, your NestJS app owns the whole authentication flow: storing users (hashed passwords) in your own database, verifying credentials on login, and **issuing** its own signed JWTs — using **Passport.js**, a popular authentication middleware, via Nest's official wrapper.

```bash
npm install @nestjs/jwt passport-jwt @nestjs/passport passport @nestjs/config @nestjs/mongoose bcrypt mongoose @types/bcrypt
```
> ⚠️ **Package name correction:** it's **`@nestjs/jwt`**, not `@nestjs/jsonwebtoken` — that package name doesn't exist. `@nestjs/jwt` is Nest's official wrapper around JWT signing/verification, and it's what actually gets imported later in `auth.module.ts` and `auth.service.ts` below.

**User schema (Mongoose, same pattern as Section 20):**
```ts
// user.schema.ts
import { Document } from 'mongoose';
import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';

@Schema({ timestamps: true })
export class User {
  @Prop({ required: true, unique: true })   // unique: true prevents two accounts sharing the same email at the database level
  email!: string;

  @Prop({ required: true })
  password!: string;                        // stores the HASHED password — never the plain-text password
}

export type UserDocument = User & Document;
export const UserSchema = SchemaFactory.createForClass(User);
```

**The strategy — how Passport actually checks incoming tokens:**
```ts
// jwt.strategy.ts
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Injectable } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(configService: ConfigService) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),   // tells Passport WHERE to find the token: the "Authorization: Bearer <token>" header
      secretOrKey: configService.get<string>('JWT_SECRET') ?? '', // the secret used to verify the token's signature
    });
  }

  async validate(payload: any) {
    // Passport calls this automatically ONLY after it has already verified the token's
    // signature and expiry are valid — this method just decides what shape to attach to `request.user`.
    return { userId: payload.sub, email: payload.email };
  }
}
```
> This `JwtStrategy` class is Passport's version of the manual `jwt.verify()` call from Approach A — same underlying idea (verify the signature, trust the payload), just wired through Passport's plugin system instead of doing it by hand in a guard.

**The service — signup, login, and issuing tokens:**
```ts
// auth.service.ts
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';           // NOTE: `import * as bcrypt` (not a default import) — matches how bcrypt's CommonJS module is typically consumed in a Nest/TS project
import { User, UserDocument } from './user.schema';

@Injectable()
export class AuthService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    private jwtService: JwtService,
  ) {}

  async signup(email: string, password: string) {
    const hash = await bcrypt.hash(password, 10);    // NEVER store plain-text passwords — 10 is the "salt rounds", a cost factor that makes brute-forcing slower
    const user = new this.userModel({ email, password: hash });
    return user.save();
  }

  async login(email: string, password: string) {
    const user = await this.userModel.findOne({ email });
    if (!user) {
      throw new UnauthorizedException('Invalid credentials');   // don't say "email not found" specifically — that leaks which emails are registered
    }

    const isMatch = await bcrypt.compare(password, user.password);
    // ⚠️ MUST be awaited — bcrypt.compare() returns a Promise. Without `await` (as in the raw draft),
    // `isMatch` would be the Promise OBJECT itself, which is always truthy — meaning `if (!isMatch)`
    // would basically NEVER trigger, letting ANY password through as if it matched. This is a serious
    // security bug that's easy to introduce by simply forgetting one keyword.

    if (!isMatch) {
      throw new UnauthorizedException('Invalid credentials');
      // Also note: returning `null` here (as in the raw draft) isn't right either — Nest would send
      // that back as a 200 OK with a `null` body, which looks like a "successful" response to the
      // client. Throwing UnauthorizedException correctly sends a 401 status instead.
    }

    const payload = { email: user.email, sub: user._id };
    return {
      accessToken: this.jwtService.sign(payload),   // THIS is where a fresh JWT is actually created and signed
    };
  }
}
```

**The controller — signup/login endpoints, plus a protected route:**
```ts
// auth.controller.ts
import { Body, Controller, Get, Post, Request, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('signup')                                  // ⚠️ needs its OWN path — see the routing bug explained below
  signup(@Body() body: { email: string; password: string }) {
    return this.authService.signup(body.email, body.password);
  }

  @Post('login')                                   // ⚠️ needs its OWN path too
  login(@Body() body: { email: string; password: string }) {
    return this.authService.login(body.email, body.password);
  }

  @UseGuards(AuthGuard('jwt'))    // 'jwt' tells Passport to use the JwtStrategy registered above
  @Get('profile')
  getProfile(@Request() req) {
    return req.user;              // this is exactly whatever JwtStrategy.validate() returned
  }
}
```

> **⭐ Routing bug fix — "why can't `signup` and `login` both be `@Post()` with no path?"** In the raw draft, both methods were decorated as plain `@Post()` with no path argument — which means **both** would map to the exact same route, `POST /auth`. Nest can't have two different handlers answering the same method+path combination; this either fails at startup or silently means only one of them is ever actually reachable. The fix is simply giving each its own sub-path: `@Post('signup')` and `@Post('login')`, so they become `POST /auth/signup` and `POST /auth/login` — two distinct, unambiguous routes.

**Wiring it all together in the module:**
```ts
// auth.module.ts
import { Module } from '@nestjs/common';
import { MongooseModule } from '@nestjs/mongoose';
import { JwtModule } from '@nestjs/jwt';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { User, UserSchema } from './user.schema';
import { JwtStrategy } from './jwt.strategy';

@Module({
  imports: [
    MongooseModule.forFeature([{ name: User.name, schema: UserSchema }]),
    JwtModule.registerAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (config: ConfigService) => ({
        secret: config.get<string>('JWT_SECRET'),   // pulled from .env, used to SIGN new tokens (and JwtStrategy uses the same secret to VERIFY them)
        signOptions: { expiresIn: '1h' },            // every issued token automatically expires after 1 hour
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],   // JwtStrategy must be registered as a provider so Passport can pick it up
})
export class AuthModule {}
```

```ts
// app.module.ts — final wiring
import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { MongooseModule } from '@nestjs/mongoose';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthModule } from './auth/auth.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    MongooseModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        uri: configService.get<string>('MONGO_URI'),
      }),
    }),
    AuthModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
```

**Execution Flow (`POST /auth/signup` with `{ email, password }`):** Request arrives → `signup()` calls `authService.signup()` → `bcrypt.hash(password, 10)` turns the plain password into an irreversible hash → a new `User` document is created with the email + hashed password and saved to MongoDB → the saved user is returned (ideally you'd strip the password field before returning it in a production app).

**Execution Flow (`POST /auth/login` with correct credentials):** Request arrives → `login()` looks up the user by email → `bcrypt.compare()` checks the submitted password against the stored hash (properly `await`-ed) → on a match, a `payload` containing `email` and `sub` (the user's Mongo `_id`) is built → `jwtService.sign(payload)` signs a brand-new JWT using the app's `JWT_SECRET`, valid for 1 hour → that token is returned to the client as `{ accessToken }`.

**Execution Flow (`GET /auth/profile` with `Authorization: Bearer <accessToken>`):** Request arrives → `@UseGuards(AuthGuard('jwt'))` triggers Passport's JWT strategy → Passport extracts the token from the header, verifies its signature and expiry using `JWT_SECRET` → if valid, it calls `JwtStrategy.validate(payload)`, whose return value becomes `req.user` → `getProfile()` simply returns that `req.user` object back to the client.

### Approach A vs Approach B — when to use which

| | **A: Verify externally-issued (Supabase)** | **B: Issue your own (Passport + Mongo)** |
|---|---|---|
| Who manages user accounts/passwords | Supabase | Your own app/database |
| Where JWTs are created | Supabase's auth service | Your `AuthService` via `jwtService.sign()` |
| Your app's responsibility | Just verify the signature is genuine | Full lifecycle: hashing, storing, verifying credentials, issuing, and later verifying tokens |
| Good for | Getting auth up quickly without building it yourself; offloading user management | Full control over the auth flow, custom user models, no third-party dependency for auth |

---

## 24. GraphQL in NestJS

### What is GraphQL?

**GraphQL** is a modern approach to building APIs, developed by **Facebook** and open-sourced in **2015**. It's an alternative to REST (everything from Section 9 onward) — same underlying goal (client and server talking to each other), fundamentally different shape.

### The core problem GraphQL solves

With a typical REST API, the **server** decides exactly what data comes back from each endpoint. This causes two common, opposite problems:

- **Over-fetching:** the endpoint returns *more* fields than the client actually needs. E.g. `GET /employees/5` might return `{ id, name, position, department, salary, address, hireDate, manager, ... }`, when a mobile screen only wanted to display the employee's `name`. All that extra data was fetched and sent over the network for nothing.
- **Under-fetching:** the endpoint doesn't return *enough*, forcing the client to make several follow-up requests to stitch together what it actually needed. E.g. getting an employee's name (`GET /employees/5`) and then needing a *second* request (`GET /departments/3`) just to also show their department's name.

**GraphQL's fix:** instead of the server deciding the response shape, the **client specifies exactly which fields it wants**, in the request itself, and the server returns *exactly* that — no more, no less. This directly eliminates both over-fetching and under-fetching in one move.

### Single endpoint, not many

A REST API typically has many URLs (`/employees`, `/employees/5`, `/departments`, `/departments/3`, ...). GraphQL, by contrast, exposes **just one endpoint** (conventionally `/graphql`). Every request — whether it's asking for employees, departments, or anything else — goes to that same URL; what data comes back is entirely determined by the **query** the client sends in the request body, not by which URL was hit.

### REST vs GraphQL — the practical comparison

| | **REST** | **GraphQL** |
|---|---|---|
| Endpoints | Many (one per resource/action) | One single endpoint |
| Response shape | Fixed by the server, per endpoint | Chosen by the client, per request |
| Over/under-fetching | Common problem | Solved by design |
| Caching | Simple — HTTP caching works naturally per-URL | Harder — a single endpoint makes typical HTTP/URL-based caching much less useful, needs custom caching strategies |
| Learning curve / tooling | Simple, ubiquitous, huge tooling ecosystem | Steeper learning curve; needs its own schema, resolvers, and often a dedicated client library (e.g. Apollo) |
| File uploads / simple actions | Very natural (`POST` a file) | Awkward — not designed for this out of the box, needs extensions |
| Best fit | Simple CRUD apps, public APIs, when caching matters a lot | Apps with complex, nested, client-varying data needs (e.g. many different frontend clients — web, mobile — each wanting different slices of the same data) |

**GraphQL's disadvantages, specifically:**
- More complex to set up and reason about than REST for simple use cases — often overkill for a small CRUD app.
- Harder to cache at the HTTP level, since everything goes through one endpoint with `POST` requests (caching typically relies on GET + distinct URLs).
- Every possible query shape has to be defined and secured on the server (a poorly-secured GraphQL API can let a client ask for deeply nested, expensive queries — this needs deliberate query complexity/depth limiting).
- Error handling is different — GraphQL typically returns `200 OK` even for errors, with error details inside the response body, which trips up tooling built around standard HTTP status codes.

### A CRUD example — GraphQL in NestJS (code-first approach)

Nest supports building a GraphQL API using TypeScript classes and decorators (the "code-first" approach), which will feel familiar coming from Controllers/Entities.

```bash
npm install @nestjs/graphql @nestjs/apollo @apollo/server graphql
```

**Setting up the GraphQL module (root):**
```ts
// app.module.ts
import { Module } from '@nestjs/common';
import { GraphQLModule } from '@nestjs/graphql';
import { ApolloDriver, ApolloDriverConfig } from '@nestjs/apollo';
import { EmployeeModule } from './employee/employee.module';

@Module({
  imports: [
    GraphQLModule.forRoot<ApolloDriverConfig>({
      driver: ApolloDriver,
      autoSchemaFile: true,   // Nest auto-generates the GraphQL schema file from your decorated classes below — no need to hand-write schema syntax
    }),
    EmployeeModule,
  ],
})
export class AppModule {}
```

**The "type" — GraphQL's equivalent of an Entity/DTO, describing the shape clients can query:**
```ts
// employee.type.ts
import { ObjectType, Field, Int } from '@nestjs/graphql';

@ObjectType()                    // marks this class as a GraphQL type clients can query fields from
export class EmployeeType {
  @Field(() => Int)
  id!: number;

  @Field()
  name!: string;

  @Field()
  position!: string;
}
```

**The Resolver — GraphQL's equivalent of a Controller:**
```ts
// employee.resolver.ts
import { Resolver, Query, Mutation, Args, Int } from '@nestjs/graphql';
import { EmployeeType } from './employee.type';
import { EmployeeService } from './employee.service';

@Resolver(() => EmployeeType)
export class EmployeeResolver {
  constructor(private readonly employeeService: EmployeeService) {}

  @Query(() => [EmployeeType])                       // a Query = GraphQL's version of GET (read-only)
  employees() {
    return this.employeeService.findAll();
  }

  @Query(() => EmployeeType, { nullable: true })
  employee(@Args('id', { type: () => Int }) id: number) {
    return this.employeeService.findOne(id);
  }

  @Mutation(() => EmployeeType)                       // a Mutation = GraphQL's version of POST/PUT/PATCH/DELETE (anything that changes data)
  createEmployee(
    @Args('name') name: string,
    @Args('position') position: string,
  ) {
    return this.employeeService.create({ name, position });
  }

  @Mutation(() => EmployeeType)
  updateEmployee(
    @Args('id', { type: () => Int }) id: number,
    @Args('name', { nullable: true }) name?: string,
    @Args('position', { nullable: true }) position?: string,
  ) {
    return this.employeeService.update(id, { name, position });
  }

  @Mutation(() => Boolean)
  removeEmployee(@Args('id', { type: () => Int }) id: number) {
    return this.employeeService.remove(id);
  }
}
```
> **`@Query()` vs `@Mutation()`** is the core CRUD split in GraphQL: **Query = Read** (safe, doesn't change data), **Mutation = Create/Update/Delete** (anything that changes state). This mirrors REST's GET vs POST/PUT/PATCH/DELETE split, just expressed differently — one endpoint, but the *operation type* inside the request body tells the server whether this is a read or a write.

```ts
// employee.module.ts
import { Module } from '@nestjs/common';
import { EmployeeResolver } from './employee.resolver';
import { EmployeeService } from './employee.service';

@Module({
  providers: [EmployeeResolver, EmployeeService],   // Resolvers are registered as providers, same slot Controllers occupy in a REST module
})
export class EmployeeModule {}
```

**What the client actually sends** (this is the whole point — the client picks the shape):
```graphql
# A query asking for ONLY id and name — no position, no anything else — solving over-fetching directly
query {
  employees {
    id
    name
  }
}
```
```graphql
# A mutation to create a new employee
mutation {
  createEmployee(name: "Arsalan", position: "Backend Developer") {
    id
    name
    position
  }
}
```

**Execution Flow (the `employees { id name }` query above):** Client sends a single `POST /graphql` request with that query text in the body → Nest's GraphQL layer parses the query and matches `employees` to the `EmployeeResolver.employees()` method → the resolver calls `employeeService.findAll()`, which (just like any REST service) fetches the full list of employees from the database (with every field: `id`, `name`, `position`) → **before** sending the response, GraphQL filters the result down to *only* the fields the client actually asked for (`id` and `name`) → the client receives exactly that shape, nothing more — `position` was never included in the response payload at all, even though the resolver internally fetched it.

---

## 25. Master Cheat-Sheet — full request pipeline order

```
Incoming Request
      │
      ▼
 Middleware      (Express-level, e.g. logging, no Nest context)
      │
      ▼
   Guards        (CanActivate — auth/authorization: allowed or not?)
      │
      ▼
   Pipes         (Validate/transform incoming data — e.g. ValidationPipe, ParseIntPipe)
      │
      ▼
 Interceptors*   (wrap the handler — can run logic before AND after)
      │
      ▼
Route Handler    (Controller method — delegates to a Service)
      │
      ▼
   Service       (business logic, e.g. DB access via Mongoose)
      │
      ▼
   Response      (sent back to client)

*If any step throws → Exception Filters catch it and format a clean error response, short-circuiting the rest of the pipeline.
```

### CLI generator quick reference
```bash
nest g controller <name>
nest g service <name>
nest g module <name>
nest g pipe <path/name>
nest g guard <path/name>
nest g filter <path/name>
nest g middleware <path/name>
```

### Package quick reference
```bash
npm install @nestjs/mongoose mongoose @nestjs/config   # MongoDB + env vars
npm install class-validator class-transformer          # runtime DTO validation
npm install joi                                        # env var schema validation
```