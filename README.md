# Task Manager API — практические задания по курсу «Серверный JavaScript»

Проект разбит на 5 этапов. Каждый этап — отдельный commit и git-тег:

| Этап | Тема | Тег |
| ---- | ---- | --- |
| 1 | TypeScript + NestJS Basics + CRUD & Validation | `stage-1` |
| 2 | Repository Pattern Refactor | `stage-2` |
| 3 | PostgreSQL + Prisma Integration | `stage-3` |
| 4 | JWT Authentication + Roles/Ownership | `stage-4` |
| 5 | Exception Filters & Logging + Interceptors | `stage-5` |

## Стек

- Node.js 20, TypeScript 5, NestJS 11
- class-validator / class-transformer, DTO + PartialType
- PostgreSQL 16 + Prisma ORM 6
- JWT (@nestjs/jwt, passport-jwt), bcrypt
- Winston + nest-winston

## Быстрый старт

```bash
# 1. Зависимости
npm install

# 2. База данных (macOS, Homebrew)
brew install postgresql@16
brew services start postgresql@16
psql -d postgres -c "create role taskmanager login password 'taskmanager' createdb;"
psql -d postgres -c "create database taskmanager_db owner taskmanager;"

# 3. Переменные окружения
cp .env.example .env        # при необходимости поправьте DATABASE_URL

# 4. Схема БД
npx prisma migrate dev
npx prisma generate

# 5. Запуск
npm run start:dev           # http://localhost:3000
```

Если база уже была заполнена данными и схема менялась:

```bash
npx prisma migrate reset --force
```

## Переключение между этапами

```bash
git checkout stage-1        # код первого этапа (in-memory)
npm install                 # если менялись зависимости
npm run start:dev
git checkout stage-5        # вернуться к финальной версии
```

Этапы 1–2 работают без базы данных: задачи хранятся в памяти и пропадают после перезапуска.
Этапы 3–5 требуют PostgreSQL и применённых миграций.

## Эндпоинты

### Задачи

| Метод | Путь | Доступ | Описание |
| ----- | ---- | ------ | -------- |
| POST | `/tasks` | JWT | Создать задачу (`title`, `description?`, `priority`, `projectId`) |
| GET | `/tasks?page=1&limit=10` | публично | Список задач с пагинацией |
| GET | `/tasks/:id` | публично | Одна задача (404, если нет) |
| PATCH | `/tasks/:id` | JWT + владелец/admin | Обновить задачу |
| PATCH | `/tasks/:id/done` | JWT + владелец/admin | Отметить выполненной (400, если уже done) |
| DELETE | `/tasks/:id` | JWT + владелец/admin | Удалить задачу |

### Проекты

| Метод | Путь | Доступ | Описание |
| ----- | ---- | ------ | -------- |
| POST | `/projects` | JWT | Создать проект, `ownerId` берётся из токена |
| GET | `/projects` | публично | Список проектов |
| GET | `/projects/:id` | публично | Проект вместе с задачами (`include: { tasks: true }`) |
| PATCH | `/projects/:id` | JWT + владелец/admin | Переименовать проект |
| DELETE | `/projects/:id` | JWT + `admin` | Удалить проект (каскадно удаляются задачи) |

### Аутентификация

| Метод | Путь | Доступ | Описание |
| ----- | ---- | ------ | -------- |
| POST | `/auth/register` | публично | Регистрация (409 при дубликате email) |
| POST | `/auth/login` | публично | Логин, возвращает `access_token` |
| GET | `/auth/profile` | JWT | Текущий пользователь из токена |

## Структура

```
src/
  auth/                 # JWT-стратегия, guard'ы, роли, DTO
  common/
    exceptions/         # UserAlreadyExistsException, TaskAlreadyDoneException
    filters/            # AllExceptionsFilter
    interceptors/       # ResponseTransformInterceptor, RequestTimingInterceptor
    logger/             # winston.config.ts
  prisma/               # PrismaService, PrismaModule
  projects/             # CRUD проектов
  tasks/
    dto/                # CreateTaskDto, UpdateTaskDto
    repositories/       # TasksRepository
    tasks.controller.ts
    tasks.service.ts
    tasks.module.ts
prisma/
  schema.prisma
  migrations/
```

## Postman

Импортируйте `postman/Task-Manager-API.postman_collection.json`. Коллекция разложена по папкам
«Этап 1» … «Этап 5». В переменных коллекции уже заданы `baseUrl`, `tokenA`, `tokenB`,
`projectId`, `taskId`; токены и id подставляются автоматически из ответов на login/create.

## Логи

Winston пишет в `logs/combined.log` (все запросы) и `logs/error.log` (только ошибки).
Папка создаётся автоматически при первом запуске.
