import { BadRequestException } from '@nestjs/common';

export class TaskAlreadyDoneException extends BadRequestException {
  constructor(id: number) {
    super(`Задача с id ${id} уже выполнена`);
  }
}
