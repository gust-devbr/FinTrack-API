import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { Theme, TransactionType } from '@prisma/client';

export class UpdateUserSettingDto {
  @ApiProperty({ description: 'Tema' })
  @IsOptional()
  @IsEnum(Theme)
  theme?: Theme;

  @ApiProperty({ description: 'Tipo de transação' })
  @IsOptional()
  @IsEnum(TransactionType)
  defaultTransactionType?: TransactionType;
}
