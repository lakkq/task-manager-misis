import { IsEmail, IsString, MinLength } from 'class-validator';

export class RegisterDto {
  @IsEmail({}, { message: 'email должен быть корректным адресом' })
  email: string;

  @IsString({ message: 'password должен быть строкой' })
  @MinLength(6, { message: 'password должен содержать минимум 6 символов' })
  password: string;
}
