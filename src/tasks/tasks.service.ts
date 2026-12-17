import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { randomUUID } from 'crypto';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { Task } from './interfaces/task.interface';
import { TasksRepository } from './repositories/tasks.repository';

@Injectable()
export class TasksService {
  constructor(private readonly tasksRepository: TasksRepository) {}

  create(createTaskDto: CreateTaskDto): Task {
    const task: Task = {
      id: randomUUID(),
      title: createTaskDto.title,
      description: createTaskDto.description ?? '',
      isDone: false,
      priority: createTaskDto.priority,
    };
    return this.tasksRepository.create(task);
  }

  findAll(page = 1, limit = 10) {
    const tasks = this.tasksRepository.findAll();
    const start = (page - 1) * limit;
    return {
      data: tasks.slice(start, start + limit),
      total: tasks.length,
      page,
      limit,
    };
  }

  findOne(id: string): Task {
    const task = this.tasksRepository.findOne(id);
    if (!task) {
      throw new NotFoundException(`Задача с id ${id} не найдена`);
    }
    return task;
  }

  update(id: string, updateTaskDto: UpdateTaskDto): Task {
    const task = this.tasksRepository.update(id, updateTaskDto);
    if (!task) {
      throw new NotFoundException(`Задача с id ${id} не найдена`);
    }
    return task;
  }

  markAsDone(id: string): Task {
    const task = this.findOne(id);
    if (task.isDone) {
      throw new BadRequestException('Задача уже выполнена');
    }
    return this.tasksRepository.update(id, { isDone: true }) as Task;
  }

  remove(id: string): Task {
    const task = this.tasksRepository.remove(id);
    if (!task) {
      throw new NotFoundException(`Задача с id ${id} не найдена`);
    }
    return task;
  }
}
