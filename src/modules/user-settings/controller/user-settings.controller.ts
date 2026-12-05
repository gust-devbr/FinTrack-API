import {
  Controller,
  Get,
  Body,
  Patch,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';

import { UserSettingsService } from '../service/user-settings.service';
import { UpdateUserSettingDto } from '../dto/update-user-setting.dto';
import { UserSettingsDto } from '../dto/response/response-user-settings.dto';

import { AuthGuard } from '@/modules/auth/guard/auth.guard';
import { UserId } from '@/common/decorators/user-id.decorator';

@ApiTags('UserSettings')
@Controller('user-settings')
@UseGuards(AuthGuard)
export class UserSettingsController {
  constructor(private readonly userSettingsService: UserSettingsService) {}

  @ApiResponse({
    status: 200,
    description: 'Buscar configurações do usuário',
    type: UserSettingsDto,
  })
  @HttpCode(HttpStatus.OK)
  @Get()
  async findByUser(@UserId() userId: string) {
    return await this.userSettingsService.findByUserId(userId);
  }

  @ApiResponse({
    status: 200,
    description: 'Atualizar configurações do usuário',
    type: UserSettingsDto,
  })
  @HttpCode(HttpStatus.OK)
  @Patch()
  async update(
    @UserId() userId: string,
    @Body() updateUserSettingDto: UpdateUserSettingDto,
  ) {
    return await this.userSettingsService.update(userId, updateUserSettingDto);
  }
}
