import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { RequestUser } from '../auth/interfaces/jwt-payload.interface';
import { CreateProjectDto } from './dto/create-project.dto';
import { UpdateProjectDto } from './dto/update-project.dto';
import { ProjectsRepository } from './projects.repository';

@Injectable()
export class ProjectsService {
  constructor(private readonly projectsRepository: ProjectsRepository) {}

  create(createProjectDto: CreateProjectDto, ownerId: number) {
    return this.projectsRepository.create(createProjectDto.name, ownerId);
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

  async update(id: number, updateProjectDto: UpdateProjectDto, user: RequestUser) {
    const project = await this.findOne(id);
    this.checkOwnership(project.ownerId, user);

    return this.projectsRepository.update(
      id,
      updateProjectDto.name as string,
    );
  }

  async remove(id: number) {
    await this.findOne(id);
    return this.projectsRepository.remove(id);
  }

  private checkOwnership(ownerId: number, user: RequestUser): void {
    if (user.role !== 'admin' && ownerId !== user.id) {
      throw new ForbiddenException('Вы не являетесь владельцем этого проекта');
    }
  }
}
