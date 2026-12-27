import {
  Controller,
  Get,
  UseGuards,
  HttpCode,
  HttpStatus,
  Req,
} from '@nestjs/common';
import { type Request } from 'express';
import { ApiTags, ApiResponse } from '@nestjs/swagger';

import { ResponseDevicesDto } from '../dto/response-devices.dto';

import { UserDevicesService } from '../service/user-devices.service';
import { AuthGuard } from '@/modules/auth/guard/auth.guard';

@ApiTags('UserDevices')
@Controller('user-devices')
@UseGuards(AuthGuard)
export class UserDevicesController {
  constructor(private readonly userDevicesService: UserDevicesService) {}

  @ApiResponse({
    status: 200,
    description: 'Buscar histórico de dispositivos',
    type: ResponseDevicesDto,
  })
  @HttpCode(HttpStatus.OK)
  @Get()
  async findAll(@Req() req: Request) {
    const { sessionId, sub } = req.user;
    return await this.userDevicesService.findAll(sub, sessionId);
  }
}
