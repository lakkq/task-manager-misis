import { Injectable } from '@nestjs/common';
import { Prisma, Task } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

export interface CreateTaskData {
  title: string;
  description?: string;
  priority: number;
  projectId: number;
}

export type TaskWithProject = Prisma.TaskGetPayload<{
  include: { project: true };
}>;

@Injectable()
export class TasksRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(data: CreateTaskData): Promise<Task> {
    return this.prisma.task.create({ data });
  }

  findAll(skip: number, take: number): Promise<Task[]> {
    return this.prisma.task.findMany({
      skip,
      take,
      orderBy: { id: 'asc' },
    });
  }

  count(): Promise<number> {
    return this.prisma.task.count();
  }

  findOne(id: number): Promise<Task | null> {
    return this.prisma.task.findUnique({ where: { id } });
  }

  findOneWithProject(id: number): Promise<TaskWithProject | null> {
    return this.prisma.task.findUnique({
      where: { id },
      include: { project: true },
    });
  }

  update(id: number, data: Partial<Task>): Promise<Task> {
    return this.prisma.task.update({ where: { id }, data });
  }

  remove(id: number): Promise<Task> {
    return this.prisma.task.delete({ where: { id } });
  }
}
