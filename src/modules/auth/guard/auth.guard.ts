import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';

import { type Request } from 'express';
import { type UserPayload } from '../types/user-payload';
import { PrismaService } from '@/database/prisma.service';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly jwtService: JwtService,
    private readonly configService: ConfigService,
    private readonly prisma: PrismaService,
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest<Request>();
    const token = this.extractTokenFromHeader(request);

    if (!token) {
      throw new UnauthorizedException('Token não fornecido');
    }

    let payload: UserPayload;

    try {
      payload = await this.jwtService.verifyAsync<UserPayload>(token, {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Access Token inválido ou expirado');
    }

    if (!payload.sub || !payload.sessionId) {
      throw new UnauthorizedException('Token sem identificação de sessão');
    }

    const session = await this.prisma.refreshToken.findFirst({
      where: {
        sessionId: payload.sessionId,
        userId: payload.sub,
        OR: [{ revokedAt: null }, { revokedAt: { isSet: false } }],
        expiresAt: { gt: new Date() },
      },
    });

    if (!session) {
      throw new UnauthorizedException('Sessão encerrada ou revogada');
    }

    request['user'] = {
      sub: payload.sub,
      sessionId: payload.sessionId,
    };

    return true;
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' && token ? token : undefined;
  }
}
