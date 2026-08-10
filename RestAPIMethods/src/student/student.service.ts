import { Injectable, NotFoundException } from '@nestjs/common';

@Injectable()
export class StudentService {
  private students = [
    { id: 1, name: 'Mohd ARsalan', age: 12 },
    { id: 2, name: 'Arsalan', age: 22 },
  ];
  getAllStudends() {
    return this.students;
  }
  getStudenById(id: number) {
    const student = this.students.find((s) => s.id === id);
    if (!student) throw new NotFoundException('Student not found');
    return student;
  }
  createStudent(data: { name: string; age: number }) {
    const newStudent = {
      id: Date.now(),
      ...data,
    };
    this.students.push(newStudent);
    return newStudent;
  }
  updateStudentById(id: number, data: Partial<{ name: string; age: number }>) {
    const student = this.getStudenById(id);
    Object.assign(student, data);
    return student;
  }

  updateCompleteStu(id: number, data: { name: string; age: number }) {
    const index = this.students.findIndex((s) => s.id === id);
    if (index === -1) throw new NotFoundException('Student not found');
    this.students[index] = { id, ...data };
    return this.students[index];
  }

  deleteStudent(id: number) {
    const index = this.students.findIndex((s) => s.id === id);
    if (index === -1) throw new NotFoundException('Student not found');
    const deleted = this.students.splice(index, 1);
    return deleted;
  }
}
