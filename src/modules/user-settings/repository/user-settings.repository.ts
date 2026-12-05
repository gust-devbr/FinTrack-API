import { Injectable } from '@nestjs/common';
import { PrismaService } from '@/database/prisma.service';
import type { IUserSettingsRepository } from './interface-user-settings.repository';

import { UpdateUserSettingDto } from '../dto/update-user-setting.dto';
import { UserSetting } from '../entities/user-setting.entity';

@Injectable()
export class UserSettingsRepository implements IUserSettingsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findByUserId(userId: string): Promise<UserSetting> {
    return await this.prisma.userSettings.upsert({
      where: { userId },
      create: { userId },
      update: {},
    });
  }

  async update(
    userId: string,
    data: UpdateUserSettingDto,
  ): Promise<UserSetting> {
    return this.prisma.userSettings.upsert({
      where: { userId },
      create: {
        userId,
        ...data,
      },
      update: data,
    });
  }
}
