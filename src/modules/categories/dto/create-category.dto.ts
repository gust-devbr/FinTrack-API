import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({
    description: 'Nome da categoria',
    example: 'Lazer',
  })
  @IsNotEmpty()
  @IsString()
  name!: string;

  @ApiProperty({
    description: 'Cor da categoria',
    example: '#349BEB',
  })
  @IsNotEmpty()
  @IsString()
  color!: string;

  @ApiProperty({ description: 'Ícone da categoria' })
  @IsNotEmpty()
  @IsString()
  icon!: string;

  @ApiProperty({
    description: 'Limite de gastos da categoria',
    example: 1000,
    required: false,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(0)
  goal?: number;
}
