import { Injectable, Param } from '@nestjs/common';
import { InjectModel, Prop } from '@nestjs/mongoose';
import { Student, StudentDocument } from './student.schema';
import { Model } from 'mongoose';

@Injectable()
export class StudentService {
  constructor(
    @InjectModel(Student.name) private studentModel : Model<StudentDocument>
  ){}

  async createStudent(data:Partial<Student>):Promise<Student>{
    const newStudent = new this.studentModel(data);
    return newStudent.save()
  }

  async getAllStudents():Promise<Student[]>{
    return this.studentModel.find().exec()
  }

  async getStudent(id:string):Promise<Student | null>{
    const student= this.studentModel.findById(id).exec()
    return student;
  }
}
 