import { describe, it, expect, beforeEach, jest } from '@jest/globals';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { NotFoundException } from '@nestjs/common';
import { BooksService } from './books.service';
import { BookEntity, CoverType } from './entities/book.entity';
import { PublisherEntity } from '../publishers/entities/publisher.entity';
import { GenreEntity } from '../genres/entities/genre.entity';
import { SlugService } from '../shared/slug/slug.service';

describe('BooksService', () => {
  let service: BooksService;
  let bookRepo: any;
  let pubRepo: any;
  let genreRepo: any;
  let slugService: any;

  const mockBook = {
    id: 'book-uuid-1',
    title: 'Clean Code',
    slug: 'clean-code',
    price: 39.99,
    isbn: '9780132350884',
    pageCount: 464,
    author: 'Robert Martin',
    coverType: CoverType.Paperback,
    publisher: null,
    genres: [],
  };

  beforeEach(async () => {
    bookRepo = {
      create: jest
        .fn<(dto: Record<string, unknown>) => Record<string, unknown>>()
        .mockImplementation((dto) => dto),
      save: jest
        .fn<(item: Record<string, unknown>) => Promise<unknown>>()
        .mockImplementation((item) =>
          Promise.resolve({ id: mockBook.id, ...item }),
        ),
      findOne: jest.fn<() => Promise<typeof mockBook | null>>(),
      findOneBy: jest.fn<() => Promise<unknown>>(),
      delete: jest.fn(),
    };
    pubRepo = { existsBy: jest.fn() };
    genreRepo = {
      findBy: jest.fn<() => Promise<GenreEntity[]>>().mockResolvedValue([]),
      create: jest.fn(),
    };
    slugService = {
      generateSlug: jest.fn<() => string>().mockReturnValue('clean-code'),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        BooksService,
        { provide: getRepositoryToken(BookEntity), useValue: bookRepo },
        { provide: getRepositoryToken(PublisherEntity), useValue: pubRepo },
        { provide: getRepositoryToken(GenreEntity), useValue: genreRepo },
        { provide: SlugService, useValue: slugService },
      ],
    }).compile();

    service = module.get<BooksService>(BooksService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('create', () => {
    it('creates a book and returns it', async () => {
      const dto = {
        title: 'Clean Code',
        price: 39.99,
        isbn: '9780132350884',
        pageCount: 464,
        author: 'Robert Martin',
      };
      bookRepo.findOneBy.mockResolvedValue(null);
      bookRepo.findOne.mockResolvedValue(mockBook);

      const result = await service.create(dto as any);

      expect(result).toEqual(mockBook);
      expect(bookRepo.save).toHaveBeenCalledTimes(1);
    });
  });

  describe('findOne', () => {
    it('returns a book when found', async () => {
      bookRepo.findOne.mockResolvedValue(mockBook);
      const result = await service.findOne(mockBook.id);
      expect(result).toEqual(mockBook);
    });

    it('throws NotFoundException when missing', async () => {
      bookRepo.findOne.mockResolvedValue(null);
      await expect(service.findOne('missing-id')).rejects.toThrow(
        NotFoundException,
      );
    });
  });
});