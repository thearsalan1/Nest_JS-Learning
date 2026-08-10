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

@Controller('student')
export class StudentController {
  constructor(private readonly studentService: StudentService) {}

  @Get()
  getAllStudents() {
    return this.studentService.getAllStudends();
  }
  @Get(':id')
  getStudentById(@Param('id') id: string) {
    return this.studentService.getStudenById(Number(id));
  }
  @Post()
  createStudent(@Body() body: { name: string; age: number }) {
    return this.studentService.createStudent(body);
  }
  @Put(':id')
  updateStudent(
    @Param('id') id: string,
    @Body() body: { name: string; age: number },
  ) {
    return this.studentService.updateCompleteStu(Number(id), body);
  }
  @Patch(':id')
  update(
    @Param('id') id: string,
    @Body() body: Partial<{ name: string; age: number }>,
  ) {
    return this.studentService.updateStudentById(Number(id), body);
  }
  @Delete(':id')
  deleteStudent(@Param('id') id: string) {
    return this.studentService.deleteStudent(Number(id));
  }
}
