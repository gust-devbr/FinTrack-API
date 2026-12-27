import { Injectable } from '@nestjs/common';

import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class UserDevicesService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(userId: string, currentSessionId: string) {
    const data = await this.prisma.refreshToken.findMany({
      where: { userId },
      select: {
        id: true,
        sessionId: true,
        deviceName: true,
        deviceType: true,
        browser: true,
        operatingSystem: true,
        ipAddress: true,
        lastActiveAt: true,
        expiresAt: true,
        revokedAt: true,
        createdAt: true,
      },
      orderBy: { lastActiveAt: 'asc' },
    });

    const devices = data.map((device) => ({
      ...device,
      isCurrent: device.sessionId === currentSessionId,
      isActive:
        !device.revokedAt &&
        (!device.expiresAt || device.expiresAt > new Date()),
    }));

    return { devices };
  }
}
