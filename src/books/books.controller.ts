import {
  Body,
  Controller,
  Delete,
  Get,
  Header,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import {
  ApiBearerAuth,
  ApiOperation,
  ApiResponse,
  ApiTags,
} from '@nestjs/swagger';
import { Public } from '../auth/decorators/public.decorator';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '../users/enums/role.enum';
import { BooksService } from './books.service';
import { CreateBookDto } from './dto/create-book.dto';
import { FindBooksQueryDto } from './dto/find-books-query.dto';
import { UpdateBookDto } from './dto/update-book.dto';
import { BookEntity } from './entities/book.entity';

@ApiTags('book-catalog')
@Controller('books')
export class BooksController {
  constructor(private readonly booksService: BooksService) {}

  @Public()
  @Get()
  @Header('X-API-Version', '1.0')
  @Header('X-Service-Status', 'operational')
  @ApiOperation({ summary: 'list books with optional genre filter' })
  @ApiResponse({ status: 200, description: 'books returned' })
  findAll(@Query() query: FindBooksQueryDto): Promise<BookEntity[]> {
    return this.booksService.findAll(query);
  }

  @Public()
  @Get(':id')
  @ApiOperation({ summary: 'get a single book by id' })
  @ApiResponse({ status: 200, description: 'book found' })
  @ApiResponse({ status: 404, description: 'book not found' })
  findOne(@Param('id', ParseUUIDPipe) id: string): Promise<BookEntity> {
    return this.booksService.findOne(id);
  }

  @Roles(Role.Editor, Role.Admin)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'create a new book' })
  @ApiResponse({ status: 201, description: 'book created' })
  @ApiResponse({ status: 400, description: 'invalid book payload' })
  @ApiResponse({ status: 401, description: 'missing or invalid token' })
  @ApiResponse({ status: 403, description: 'not enough rights' })
  create(@Body() createBookDto: CreateBookDto): Promise<BookEntity> {
    return this.booksService.create(createBookDto);
  }

  @Roles(Role.Editor, Role.Admin)
  @Patch(':id')
  @ApiBearerAuth()
  @ApiOperation({ summary: 'update an existing book' })
  @ApiResponse({ status: 200, description: 'book updated' })
  @ApiResponse({ status: 400, description: 'invalid book payload' })
  @ApiResponse({ status: 401, description: 'missing or invalid token' })
  @ApiResponse({ status: 403, description: 'not enough rights' })
  @ApiResponse({ status: 404, description: 'book not found' })
  update(
    @Param('id', ParseUUIDPipe) id: string,
    @Body() updateBookDto: UpdateBookDto,
  ): Promise<BookEntity> {
    return this.booksService.update(id, updateBookDto);
  }

  @Roles(Role.Editor, Role.Admin)
  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @ApiBearerAuth()
  @ApiOperation({ summary: 'remove a book' })
  @ApiResponse({ status: 204, description: 'book removed' })
  @ApiResponse({ status: 401, description: 'missing or invalid token' })
  @ApiResponse({ status: 403, description: 'not enough rights' })
  @ApiResponse({ status: 404, description: 'book not found' })
  remove(@Param('id', ParseUUIDPipe) id: string): Promise<void> {
    return this.booksService.remove(id);
  }
}