import { Injectable } from '@nestjs/common';
import { Project } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class ProjectsRepository {
  constructor(private readonly prisma: PrismaService) {}

  create(name: string, ownerId: number): Promise<Project> {
    return this.prisma.project.create({ data: { name, ownerId } });
  }

  findAll(): Promise<Project[]> {
    return this.prisma.project.findMany();
  }

  findOne(id: number) {
    return this.prisma.project.findUnique({
      where: { id },
      include: { tasks: true },
    });
  }

  update(id: number, name: string): Promise<Project> {
    return this.prisma.project.update({ where: { id }, data: { name } });
  }

  remove(id: number): Promise<Project> {
    return this.prisma.project.delete({ where: { id } });
  }
}
