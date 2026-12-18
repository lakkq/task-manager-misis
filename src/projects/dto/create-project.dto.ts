import { IsString, Length } from 'class-validator';

export class CreateProjectDto {
  @IsString({ message: 'name должен быть строкой' })
  @Length(3, 100, { message: 'name должен содержать от 3 до 100 символов' })
  name: string;
}
