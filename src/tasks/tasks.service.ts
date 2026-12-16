import { Injectable, NotFoundException } from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './task.interface';

@Injectable()
export class TasksService {
  private tasks: Task[] = [];

  create(createTaskDto: CreateTaskDto): Task {
    const task: Task = {
      id: randomUUID(),
      title: createTaskDto.title,
      description: createTaskDto.description ?? '',
      isDone: false,
      priority: createTaskDto.priority,
    };
    this.tasks.push(task);
    return task;
  }

  findAll(page = 1, limit = 10) {
    const start = (page - 1) * limit;
    return {
      data: this.tasks.slice(start, start + limit),
      total: this.tasks.length,
      page,
      limit,
    };
  }

  findOne(id: string): Task {
    const task = this.tasks.find((item) => item.id === id);
    if (!task) {
      throw new NotFoundException(`Задача с id ${id} не найдена`);
    }
    return task;
  }

  update(id: string, updateTaskDto: UpdateTaskDto): Task {
    const task = this.findOne(id);
    Object.assign(task, updateTaskDto);
    return task;
  }

  remove(id: string): Task {
    const task = this.findOne(id);
    this.tasks = this.tasks.filter((item) => item.id !== id);
    return task;
  }
}
