import { Injectable, Param } from '@nestjs/common';
import { InjectModel, Prop } from '@nestjs/mongoose';
import { Student, StudentDocument } from './student.schema';
import { Model } from 'mongoose';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(Student.name) private studentModel: Model<StudentDocument>,
  ) {}

  async createStudent(data: Partial<Student>): Promise<Student> {
    const newStudent = new this.studentModel(data);
    return newStudent.save();
  }

  async getAllStudents(): Promise<Student[]> {
    return this.studentModel.find().exec();
  }

  async getStudent(id: string): Promise<Student | null> {
    const student = this.studentModel.findById(id).exec();
    return student;
  }
  async updateCompleteStu(
    id: string,
    data: Partial<Student>,
  ): Promise<Student | null> {
    // return this.studentModel.findByIdAndUpdate(id, data, { new: true }).exec();

    // Correct
    const updated = await this.studentModel.findByIdAndUpdate(
      id,
      {
        name: data.name ?? null,
        age: data.age ?? null,
        email: data.email ?? null,
      },
      { overwrite: true, new: true },
    );
    return updated;
  }

  async updateStudent(
    id: string,
    data: Partial<Student>,
  ): Promise<Student | null> {
    return this.studentModel.findByIdAndUpdate(id, data, { new: true }).exec();
  }

  async deleteStudent(id: string): Promise<Student | null> {
    return this.studentModel.findByIdAndDelete(id);
  }
}
