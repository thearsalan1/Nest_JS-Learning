import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
} from '@nestjs/common';
import { StudentService } from './student.service';
import { Student } from './student.schema';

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

  @Put(':id')
  async updateFullStu(@Param('id') id: string, @Body() data: Partial<Student>) {
    return this.studentService.updateCompleteStu(id, data);
  }

  @Patch(':id')
  async patchStu(@Param('id') id: string, @Body() data: Partial<Student>) {
    return this.studentService.updateCompleteStu(id, data);
  }

  @Delete(':id')
  async deleteStudent(@Param('id') id: string) {
    return this.studentService.deleteStudent(id);
  }
}
