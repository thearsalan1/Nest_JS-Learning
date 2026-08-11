import { Body, Controller, Get, Param, Post } from '@nestjs/common';
import { StudentService } from './student.service';
import { Student } from './student.schema';

@Controller('student')
export class StudentController {
  constructor(private readonly studentService:StudentService){}
  @Post()
  async createStudent(@Body() data:Partial<Student>){
    return this.studentService.createStudent(data)
  }

  @Get()
  async getAllStudents(){
    return this.studentService.getAllStudents()
  }
  @Get(':id')
  async getStudentById(@Param('id')id:string){
    return this.studentService.getStudent(id)
  }
  
}
