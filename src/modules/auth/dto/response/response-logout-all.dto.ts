import { BaseResponseDto } from '@/common/dtos/base-response.dto';
import { ApiProperty } from '@nestjs/swagger';

class LogoutAllData {
  @ApiProperty({ description: 'Sessões revogadas', type: Number })
  revokedSessions!: number;
}

export class ResponseLogoutAllDto extends BaseResponseDto<LogoutAllData> {
  @ApiProperty({ type: LogoutAllData })
  declare data: LogoutAllData;
}
