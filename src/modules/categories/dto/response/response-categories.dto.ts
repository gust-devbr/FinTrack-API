import { BaseResponseDto } from '@/common/dtos/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';

class CategoryProgressDto {
  @ApiProperty({ description: 'Percentual do limite consumido', example: 85 })
  percentage!: number;

  @ApiProperty({ description: 'Valor restante do limite', example: 150 })
  remaining!: number;

  @ApiProperty({
    description: 'Indica se o limite foi ultrapassado',
    example: false,
  })
  exceeded!: boolean;
}

export class ResponseCategoriesData {
  @ApiProperty({
    description: 'ID da categoria',
    example: '68f123456789012345678901',
  })
  id!: string;

  @ApiProperty({
    description: 'Nome da categoria',
    example: 'Alimentação',
  })
  name!: string;

  @ApiProperty({
    description: 'Cor da categoria',
    example: '#349BEB',
  })
  color!: string;

  @ApiProperty({
    description: 'Ícone da categoria',
    example: 'restaurant-outline',
  })
  icon!: string;

  @ApiProperty({
    description: 'Limite de gastos da categoria',
    example: 1000,
  })
  goal!: number;

  @ApiProperty({
    description: 'Data de criação da categoria',
    example: '2026-10-21T20:00:00.000Z',
    type: String,
    format: 'date-time',
  })
  createdAt!: Date;

  @ApiProperty({
    description: 'Quantidade de transações vinculadas à categoria',
    example: 12,
  })
  transactionCount!: number;

  @ApiProperty({
    description: 'Valor total das transações da categoria',
    example: 850.5,
    type: Number,
  })
  totalAmount!: number;

  @ApiProperty({ type: CategoryProgressDto })
  progress!: CategoryProgressDto;
}

class ReturnCategories {
  @ApiProperty({ type: [ResponseCategoriesData] })
  categories!: ResponseCategoriesData[];
}

export class ResponseCategoriesDto extends BaseResponseDto<ReturnCategories> {
  @ApiProperty({ type: ReturnCategories })
  declare data: ReturnCategories;
}
