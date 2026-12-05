import { Module } from '@nestjs/common';

import { UserSettingsService } from './service/user-settings.service';
import { UserSettingsController } from './controller/user-settings.controller';
import { UserSettingsRepository } from './repository/user-settings.repository';

import { AuthModule } from '../auth/auth.module';
import { UsersModule } from '../users/users.module';

@Module({
  imports: [AuthModule, UsersModule],
  controllers: [UserSettingsController],
  providers: [UserSettingsService, UserSettingsRepository],
  exports: [UserSettingsService, UserSettingsRepository],
})
export class UserSettingsModule {}
