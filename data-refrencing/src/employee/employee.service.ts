import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Employee } from './schema/employee.schema';
import { Model } from 'mongoose';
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
    }).save();
    const employee = await new this.employeeModel({
      name: 'Arsalan',
      profile: profile._id,
    });
    return employee.save();
  }

  async findAll(): Promise<Employee[]> {
    return this.employeeModel.find().populate('Profile').exec();
  }
}
