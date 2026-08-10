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