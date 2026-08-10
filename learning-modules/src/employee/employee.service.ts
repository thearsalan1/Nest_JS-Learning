import { Injectable } from '@nestjs/common';

@Injectable()
export class EmployeeService {
  private employees = [
    { id: 1, name: 'Arsalan', type: 'Developer' },
    { id: 2, name: 'Mohd Arsalan', type: 'backend Developer' },
    { id: 3, name: 'M Arsalan', type: 'devops developer' },
  ];
  getAllEmployees() {
    return this.employees;
  }
  getEmployeeById(id: number) {
    return this.employees.find((employee) => employee.id===id);
  }
}
