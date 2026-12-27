import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseDto } from '@/common/dtos/base-response.dto';

import { UserDevice } from '../entities/user-device.entity';

class DevicesData extends UserDevice {
  @ApiProperty()
  isCurrent!: boolean;
  @ApiProperty()
  isActive!: boolean;
}

class DevicesRes {
  @ApiProperty({ type: DevicesData, isArray: true })
  devices!: DevicesData[];
}

export class ResponseDevicesDto extends BaseResponseDto<DevicesRes> {
  @ApiProperty({ type: DevicesRes })
  declare data: DevicesRes;
}
