import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  ArrayUnique,
  IsArray,
  IsEnum,
  IsInt,
  IsISBN,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsPositive,
  IsString,
  IsUUID,
  Max,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CoverType } from '../entities/book.entity';

export class CreateBookDto {
  @ApiProperty({ description: 'book title', example: 'Clean Code' })
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  readonly title!: string;

  @ApiProperty({
    description: 'book price in usd',
    example: 39.99,
    minimum: 0.01,
  })
  @IsNumber({ maxDecimalPlaces: 2 })
  @IsPositive()
  @Max(999999.99)
  readonly price!: number;

  @ApiProperty({
    description: 'isbn-10 or isbn-13 code',
    example: '9780132350884',
  })
  @IsISBN()
  readonly isbn!: string;

  @ApiProperty({ description: 'total page count', example: 464, minimum: 1 })
  @IsInt()
  @IsPositive()
  readonly pageCount!: number;

  @ApiProperty({ description: 'author full name', example: 'Robert Martin' })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @MaxLength(100)
  readonly author!: string;

  @ApiPropertyOptional({ enum: CoverType, description: 'cover type' })
  @IsOptional()
  @IsEnum(CoverType)
  readonly coverType?: CoverType;

  @ApiPropertyOptional({
    description: 'publisher uuid',
    example: 'b1f2c3d4-e5f6-7890-abcd-ef1234567890',
  })
  @IsOptional()
  @IsUUID()
  readonly publisherId?: string | null;

  @ApiPropertyOptional({
    type: [String],
    description: 'genre names',
    example: ['fiction', 'thriller'],
  })
  @IsOptional()
  @IsArray()
  @ArrayUnique()
  @IsString({ each: true })
  @IsNotEmpty({ each: true })
  @MaxLength(50, { each: true })
  readonly genres?: string[];
}