import { Injectable } from '@nestjs/common';
import { UserSettingsRepository } from '../repository/user-settings.repository';

import { UpdateUserSettingDto } from '../dto/update-user-setting.dto';

@Injectable()
export class UserSettingsService {
  constructor(private readonly settingsRepository: UserSettingsRepository) {}

  async findByUserId(userId: string) {
    const settings = await this.settingsRepository.findByUserId(userId);
    return { settings };
  }

  async update(userId: string, updateUserSettingDto: UpdateUserSettingDto) {
    const settings = await this.settingsRepository.update(
      userId,
      updateUserSettingDto,
    );

    return {
      message: 'Configurações atualizadas',
      settings,
    };
  }
}
