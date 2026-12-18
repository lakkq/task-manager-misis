import {
  IsInt,
  IsOptional,
  IsString,
  Length,
  Max,
  Min,
} from 'class-validator';

export class CreateTaskDto {
  @IsString({ message: 'title должен быть строкой' })
  @Length(3, 100, { message: 'title должен содержать от 3 до 100 символов' })
  title: string;

  @IsString({ message: 'description должен быть строкой' })
  @IsOptional()
  description?: string;

  @IsInt({ message: 'priority должен быть целым числом' })
  @Min(1, { message: 'priority не может быть меньше 1' })
  @Max(5, { message: 'priority не может быть больше 5' })
  priority: number;

  @IsInt({ message: 'projectId должен быть целым числом' })
  @Min(1, { message: 'projectId должен быть положительным' })
  projectId: number;
}
