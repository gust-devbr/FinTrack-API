import { Module } from '@nestjs/common';
import { UserDevicesService } from './service/user-devices.service';
import { UserDevicesController } from './controller/user-devices.controller';

@Module({
  controllers: [UserDevicesController],
  providers: [UserDevicesService],
})
export class UserDevicesModule {}
