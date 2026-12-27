import { ApiProperty } from '@nestjs/swagger';

export class UserDevice {
  @ApiProperty()
  id!: string;

  @ApiProperty()
  sessionId!: string;

  @ApiProperty()
  platform!: string | null;

  @ApiProperty()
  appName!: string | null;

  @ApiProperty()
  appVersion!: string | null;

  @ApiProperty()
  deviceName!: string | null;

  @ApiProperty()
  deviceType!: string | null;

  @ApiProperty()
  browser!: string | null;

  @ApiProperty()
  operatingSystem!: string | null;

  @ApiProperty()
  ipAddress!: string | null;

  @ApiProperty()
  lastActiveAt!: Date;

  @ApiProperty()
  expiresAt!: Date | null;

  @ApiProperty()
  revokedAt!: Date | null;

  @ApiProperty()
  createdAt!: Date;
}
