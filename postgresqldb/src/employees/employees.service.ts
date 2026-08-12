import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Employee } from './employees.entity';
import { Repository } from 'typeorm';

@Injectable()
export class EmployeesService {
  constructor(
    @InjectRepository(Employee) private employeeRepositry: Repository<Employee>,
  ) {}
  async create(employeeData: Partial<Employee>): Promise<Employee> {
    const employee = this.employeeRepositry.create(employeeData);
    return this.employeeRepositry.save(employee);
  }
  async get(): Promise<Employee[]> {
    return this.employeeRepositry.find();
  }
  // async getById(id: number): Promise<Employee > {
  //   const employee = this.employeeRepositry.findOneBy({ id });
  //   if (!employee) {
  //     throw new NotFoundException(`Employee wit Id: ${id} not found`);
  //   }
  //   return employee;
  // }
}
