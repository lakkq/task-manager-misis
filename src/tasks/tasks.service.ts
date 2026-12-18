import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Task } from '@prisma/client';
import { ProjectsRepository } from '../projects/projects.repository';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksRepository } from './repositories/tasks.repository';

@Injectable()
export class TasksService {
  constructor(
    private readonly tasksRepository: TasksRepository,
    private readonly projectsRepository: ProjectsRepository,
  ) {}

  async create(createTaskDto: CreateTaskDto): Promise<Task> {
    const project = await this.projectsRepository.findOne(
      createTaskDto.projectId,
    );
    if (!project) {
      throw new NotFoundException(
        `Проект с id ${createTaskDto.projectId} не найден`,
      );
    }
    return this.tasksRepository.create(createTaskDto);
  }

  async findAll(page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const [data, total] = await Promise.all([
      this.tasksRepository.findAll(skip, limit),
      this.tasksRepository.count(),
    ]);
    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<Task> {
    const task = await this.tasksRepository.findOne(id);
    if (!task) {
      throw new NotFoundException(`Задача с id ${id} не найдена`);
    }
    return task;
  }

  async update(id: number, updateTaskDto: UpdateTaskDto): Promise<Task> {
    await this.findOne(id);
    return this.tasksRepository.update(id, updateTaskDto);
  }

  async markAsDone(id: number): Promise<Task> {
    const task = await this.findOne(id);
    if (task.isDone) {
      throw new BadRequestException('Задача уже выполнена');
    }
    return this.tasksRepository.update(id, { isDone: true });
  }

  async remove(id: number): Promise<Task> {
    await this.findOne(id);
    return this.tasksRepository.remove(id);
  }
}
