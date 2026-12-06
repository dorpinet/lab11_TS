# Практична робота № 11

Варіант: 2 (книжковий онлайн-магазин)

Тема: автоматизоване тестування та документування API.

Опис: сервіс каталогу книг з попередніх робіт покрито модульними тестами (Jest) для сервісу та контролера з мокуванням залежностей, зібрано звіт покриття коду, а також додано автоматичну генерацію інтерактивної документації OpenAPI/Swagger з підтримкою Bearer JWT-авторизації.

Параметри варіанта:

| Параметр | Значення |
|---|---|
| Предметна область | книжковий онлайн-магазин |
| Розділ Swagger (`@ApiTags`) | `book-catalog` |
| Ключові сутності для тестів | `BooksService`, `BooksController` |
| Граничний випадок валідації | невалідний формат ISBN, нульова/від'ємна кількість сторінок |

Виконано рівні 1 та 2.

## Встановлення та запуск

```bash
git clone https://github.com/dorpinet/lab11_TS.git
cd lab11_TS
docker compose up -d
npm install
npm run migration:run
npm run start:dev
```

Сервер запускається за адресою: http://localhost:3000

Інтерактивна документація Swagger: http://localhost:3000/api/docs

Перевірка збірки без помилок:

```bash
npm run build
```

## Тестування

Запуск модульних тестів:

```bash
npm run test
```

Запуск зі збором покриття коду:

```bash
npm run test:cov
```

HTML-звіт покриття: `coverage/lcov-report/index.html`.

## Структура змін

```
src/
├── main.ts                           (SwaggerModule, DocumentBuilder, addBearerAuth)
├── books/
│   ├── books.controller.ts           (@ApiTags, @ApiOperation, @ApiResponse, @ApiBearerAuth)
│   ├── books.controller.spec.ts      (unit-тести контролера, мок BooksService)
│   ├── books.service.spec.ts         (unit-тести сервіса, мок репозиторіїв TypeORM)
│   └── dto/
│       ├── create-book.dto.ts        (@ApiProperty на всіх полях)
│       └── update-book.dto.ts        (PartialType з @nestjs/swagger)
tsconfig.json                         (явний rootDir для сумісності з TypeScript 6)
jest.config.ts                        (ESM-режим ts-jest під нативні ESM-пакети NestJS 12)
package.json                          (@nestjs/swagger, swagger-ui-express; скрипти test/test:cov під ESM)
```

## Реалізація

**Рівень 1:**
- створено `books.service.spec.ts`: тестовий модуль через `Test.createTestingModule()` з мок-репозиторіями (`getRepositoryToken`) для `BookEntity`, `PublisherEntity`, `GenreEntity` та мок `SlugService`;
- тест успішного створення книги перевіряє повернутий об'єкт і виклик `bookRepo.save`;
- тест пошуку за ID: позитивний сценарій (книга знайдена) і негативний — виклик неіснуючого ID кидає `NotFoundException`;
- встановлено `@nestjs/swagger` та `swagger-ui-express`, у `main.ts` налаштовано `DocumentBuilder` з назвою, описом, версією та точкою доступу `/api/docs`;
- `BooksController` позначено `@ApiTags('book-catalog')`, кожен HTTP-метод має `@ApiOperation({ summary: '...' })`.

**Рівень 2:**
- створено `books.controller.spec.ts`: `BooksService` замінено на мок-об'єкт, перевірено виклик `findAll`, `findOne`, `create` з очікуваними аргументами;
- усі поля `CreateBookDto` розмічено `@ApiProperty`/`@ApiPropertyOptional` з описом, прикладом і типом; `UpdateBookDto` успадковує їх через `PartialType` з `@nestjs/swagger`;
- кожен метод контролера доповнено `@ApiResponse()` з кодами 200/201/400/401/403/404 залежно від сценарію;
- у `DocumentBuilder` додано `.addBearerAuth()`, адмінські маршрути (`create`, `update`, `remove`) позначено `@ApiBearerAuth()`;
- зібрано звіт покриття коду (`npm run test:cov`): усі 3 test suite (`app.controller`, `books.service`, `books.controller`) та 9 тестів проходять успішно.

## Скріншоти

### Модульні тести та покриття

Результат `npm run test:cov` — 3 test suite, 9 тестів пройдено, таблиця покриття по файлах:

![test coverage](screenshots/Screenshot_2026-12-06_190555.png)

### Swagger UI

Головна сторінка документації `/api/docs` з розділами `App`, `Auth`, `book-catalog`:

![swagger ui](screenshots/Screenshot_2026-12-06_184205.png)

### Перевірка Bearer-авторизації захищених маршрутів

Запит без токена до захищеного ендпоінта повертає `401 Unauthorized`:

![without token](screenshots/Screenshot_2026-12-06_175955.png)

Той самий запит після авторизації (токен у заголовку `Authorization: Bearer ...`) успішно обробляється:

![with token](screenshots/Screenshot_2026-12-06_180045.png)

# Висновки

Під час роботи сервіс каталогу книг покрито модульними тестами з ізоляцією від бази даних через мокування репозиторіїв TypeORM, що дозволило перевірити як позитивні, так і негативні сценарії (`NotFoundException`) без підняття реальної БД. Аналогічно протестовано контролер із мок-сервісом — перевірено делегування викликів відповідним методам. До проєкту додано автоматичну генерацію документації OpenAPI через `@nestjs/swagger`: усі DTO та маршрути анотовано декораторами з описами, прикладами та кодами відповідей, а підтримка Bearer JWT-авторизації дозволяє тестувати захищені
