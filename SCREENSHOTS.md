# Памятка: как снять скриншоты

Все скриншоты делаются из Postman (`/Applications/Postman.app`), данные для pgAdmin — из
`taskmanager_db` (localhost:5432, пользователь `taskmanager` / `taskmanager`).

Импорт коллекции: Postman → Import → `postman/Task-Manager-API.postman_collection.json`.
Переменные `tokenA`, `tokenB`, `projectId`, `taskId` заполняются автоматически.

На каждом скриншоте должны быть видны метод, URL, статус-код и тело ответа
(для POST/PATCH — ещё и тело запроса).

## Порядок действий

База уже создана и пуста. Не пересоздавайте её между этапами 4 и 5, иначе тест с 409
не сработает (пользователь A должен остаться в базе).

### Этап 1 — CRUD и валидация

```bash
git checkout stage-1
npm run start:dev
```

Папка Postman «Этап 1 — CRUD и валидация».

1. `1.1` POST /tasks — 201.
2. `1.2` GET /tasks?page=1&limit=5 — 200.
3. `1.3` GET /tasks/:id — 200.
4. `1.4` PATCH /tasks/:id — 200 (меняем title/priority/isDone).
5. `1.5` DELETE /tasks/:id — 200.
6. `1.6` POST /tasks с `"priority": "high"` — 400.
7. `1.7` POST /tasks с `"title": "ab"` — 400.
8. `1.8` Временно уберите `@IsOptional()` у `description` в `CreateTaskDto`, перезапустите
   сервер, отправьте задачу без description — 400. Верните `@IsOptional()` обратно.
9. `1.9` GET /tasks/not-a-uuid — 400.

### Этап 2 — Repository Pattern

```bash
git checkout stage-2
npm run start:dev
```

10. `2.1` Скриншот дерева `src/tasks` в VS Code (папки dto, interfaces, repositories).
11. `2.2` POST /tasks, затем PATCH /tasks/:id/done — 200, isDone: true.
12. `2.3` Повторить PATCH /tasks/:id/done — 400 «Задача уже выполнена».

### Этап 3 — Prisma + PostgreSQL

```bash
git checkout stage-3
npx prisma migrate reset --force     # база пересоздаётся под схему этапа 3
npm run start:dev
```

13. `3.1` pgAdmin → taskmanager_db → Schemas → public → Tables → Project → View/Edit Data.
14. `3.2` То же для таблицы Task.
15. `3.3` POST /projects — 201.
16. `3.4` POST /tasks ×3 — 201 (все с одним projectId; можно снять историю запросов).
17. `3.5` GET /projects/:id — 200, внутри массив tasks.
18. `3.6` GET /tasks?page=1&limit=10 — 200.

### Этап 4 — JWT, роли, ownership

```bash
git checkout stage-4
npx prisma migrate reset --force
npm run start:dev
```

19. `4.1` POST /auth/register A — 201.
20. `4.2` POST /auth/register B — 201.
21. `4.3` POST /auth/login A — 201, access_token.
22. `4.4` POST /auth/login B — 201, access_token.
23. `4.5` GET /auth/profile с токеном A — 200.
24. `4.6` POST /projects с токеном A — 201, ownerId = id A.
25. `4.7` POST /tasks с токеном A — 201.
26. `4.8` DELETE /tasks/:id с токеном B — 403.
27. `4.9` DELETE /tasks/:id без заголовка Authorization — 401.
28. `4.10` DELETE /projects/:id с токеном B (роль user) — 403.
29. `4.11` Повышение роли B. В pgAdmin → Query Tool:

```sql
UPDATE "User" SET role = 'admin' WHERE email = 'b@test.com';
```

30. `4.12` DELETE /projects/:id с тем же токеном B — 200 (перелогин не нужен).
31. `4.13` GET /projects/:id — 404.

### Этап 5 — фильтры, логи, интерсепторы

```bash
git checkout master        # финальная версия, базу НЕ пересоздавать
npm run start:dev
```

32. `5.1` GET /tasks/999999 — 404 в формате `statusCode/message/timestamp/path`.
33. `5.2` POST /auth/register с email A — 409.
34. `5.3` Создать проект и задачу, PATCH /tasks/:id/done — 200.
35. `5.4` Повторить PATCH /tasks/:id/done — 400 «Задача с id N уже выполнена».
36. `5.5` GET /tasks — ответ `{ success, data, timestamp }`.
37. `5.6` Файл `logs/error.log` (VS Code или терминал).
38. `5.7` Файл `logs/combined.log`.

## Куда вставлять

В отчёте `report/Отчёт — Task Manager API (5 этапов).docx` каждая рамка
«МЕСТО ДЛЯ СКРИНШОТА» подписана номером (1.1 … 5.7). Вставьте кадр вместо рамки,
подпись под ним оставьте или перепишите своими словами.
