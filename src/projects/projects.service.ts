import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsRepository } from './projects.repository';

@Injectable()
export class ProjectsService {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  create(createProjectDto: CreateProjectDto) {
    return this.projectsRepository.create(createProjectDto.name);
  }

  findAll() {
    return this.projectsRepository.findAll();
  }

  async findOne(id: number) {
    const project = await this.projectsRepository.findOne(id);
    if (!project) {
      throw new NotFoundException(`Проект с id ${id} не найден`);
    }
    return project;
  }

  async update(id: number, updateProjectDto: UpdateProjectDto) {
    await this.findOne(id);
    return this.projectsRepository.update(id, updateProjectDto.name as string);
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.projectsRepository.remove(id);
  }
}
