import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { BooksController } from './books.controller';
import { BooksService } from './books.service';
import { BookEntity, CoverType } from './entities/book.entity';

describe('BooksController', () => {
  let controller: BooksController;
  let service: any;

  const mockBook = {
    id: 'book-uuid-1',
    title: 'Clean Code',
    slug: 'clean-code',
    price: 39.99,
    isbn: '9780132350884',
    pageCount: 464,
    author: 'Robert Martin',
    coverType: CoverType.Paperback,
  } as BookEntity;

  beforeEach(async () => {
    service = {
      findAll: jest
        .fn<() => Promise<BookEntity[]>>()
        .mockResolvedValue([mockBook]),
      findOne: jest.fn<() => Promise<BookEntity>>().mockResolvedValue(mockBook),
      create: jest.fn<() => Promise<BookEntity>>().mockResolvedValue(mockBook),
      update: jest.fn<() => Promise<BookEntity>>().mockResolvedValue(mockBook),
      remove: jest.fn<() => Promise<void>>().mockResolvedValue(undefined),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [BooksController],
      providers: [{ provide: BooksService, useValue: service }],
    }).compile();

    controller = module.get<BooksController>(BooksController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  it('findAll calls service.findAll with query', async () => {
    const query = { genre: 'fiction' } as any;
    const result = await controller.findAll(query);
    expect(service.findAll).toHaveBeenCalledWith(query);
    expect(result).toEqual([mockBook]);
  });

  it('findOne calls service.findOne with id', async () => {
    const result = await controller.findOne(mockBook.id);
    expect(service.findOne).toHaveBeenCalledWith(mockBook.id);
    expect(result).toEqual(mockBook);
  });

  it('create calls service.create with dto', async () => {
    const dto = {
      title: 'Clean Code',
      price: 39.99,
      isbn: '9780132350884',
      pageCount: 464,
      author: 'Robert Martin',
    };
    const result = await controller.create(dto as any);
    expect(service.create).toHaveBeenCalledWith(dto);
    expect(result).toEqual(mockBook);
  });
});