import { ApiProperty } from '@nestjs/swagger';
import { BaseResponseDto } from '@/common/dtos/base-response.dto';

import { UserSetting } from '../../entities/user-setting.entity';

export class UserSettingsData {
  @ApiProperty({ type: UserSetting })
  settings!: UserSetting;
}

export class UserSettingsDto extends BaseResponseDto<UserSettingsData> {
  @ApiProperty({ type: UserSettingsData })
  declare data: UserSettingsData;
}
