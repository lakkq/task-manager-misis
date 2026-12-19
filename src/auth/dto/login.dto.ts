import { IsEmail, IsString } from 'class-validator';

export class LoginDto {
  @IsEmail({}, { message: 'email должен быть корректным адресом' })
  email: string;

  @IsString({ message: 'password должен быть строкой' })
  password: string;
}
