import { ApiProperty } from '@nestjs/swagger';
import { Theme, TransactionType } from '@prisma/client';

export class UserSetting {
  @ApiProperty({ description: 'ID da configuração', type: String })
  id!: string;

  @ApiProperty({ description: 'Tema padrão', enum: Theme })
  theme!: Theme;

  @ApiProperty({
    description: 'Tipo de transação padrão',
    enum: TransactionType,
  })
  defaultTransactionType!: TransactionType;

  @ApiProperty({ description: 'ID do usuário', type: String })
  userId!: string;

  @ApiProperty({ description: 'Data de criação', type: Date })
  createdAt!: Date;

  @ApiProperty({ description: 'Data de atualização', type: Date })
  updatedAt!: Date;
}
