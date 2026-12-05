import { UserSetting } from '../entities/user-setting.entity';
import { UpdateUserSettingDto } from '../dto/update-user-setting.dto';

export interface IUserSettingsRepository {
  findByUserId(userId: string): Promise<UserSetting>;
  update(userId: string, data: UpdateUserSettingDto): Promise<UserSetting>;
}
