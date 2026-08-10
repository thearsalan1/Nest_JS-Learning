import { CreateCustomerDto } from './../dto/create-customer.dto';
import { Injectable } from '@nestjs/common';
import { customerInterface } from 'src/interface/customer.interface';

@Injectable()
export class CustomerService {
  private customers: customerInterface[] = [
    { id: 1, name: 'Arsalan', age: 12 },
  ];

  getAllCustomers(): customerInterface[] {
    return this.customers;
  }
  addCustomer(createCustomerDto: CreateCustomerDto): customerInterface {
    const newCustomer: customerInterface = {
      id: Date.now(),
      ...createCustomerDto,
    };
    this.customers.push(newCustomer);
    return newCustomer;
  }
}
