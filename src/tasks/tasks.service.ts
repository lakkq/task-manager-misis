import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Task } from '@prisma/client';
import { RequestUser } from '../auth/interfaces/jwt-payload.interface';
import { TaskAlreadyDoneException } from '../common/exceptions/task-already-done.exception';
import { ProjectsRepository } from '../projects/projects.repository';
import { CreateTaskDto } from './dto/create-task.dto';
import { UpdateTaskDto } from './dto/update-task.dto';
import { TasksRepository, TaskWithProject } from './repositories/tasks.repository';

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

  async update(
    id: number,
    updateTaskDto: UpdateTaskDto,
    user: RequestUser,
  ): Promise<Task> {
    await this.findTaskWithAccess(id, user);
    return this.tasksRepository.update(id, updateTaskDto);
  }

  async markAsDone(id: number, user: RequestUser): Promise<Task> {
    const task = await this.findTaskWithAccess(id, user);
    if (task.isDone) {
      throw new TaskAlreadyDoneException(id);
    }
    return this.tasksRepository.update(id, { isDone: true });
  }

  async remove(id: number, user: RequestUser): Promise<Task> {
    await this.findTaskWithAccess(id, user);
    return this.tasksRepository.remove(id);
  }

  private async findTaskWithAccess(
    id: number,
    user: RequestUser,
  ): Promise<TaskWithProject> {
    const task = await this.tasksRepository.findOneWithProject(id);

    if (!task) {
      throw new NotFoundException(`Задача с id ${id} не найдена`);
    }

    if (user.role !== 'admin' && task.project.ownerId !== user.id) {
      throw new ForbiddenException('Нет доступа к чужой задаче');
    }

    return task;
  }
}
