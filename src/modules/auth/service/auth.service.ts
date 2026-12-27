import {
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';

import { UAParser } from 'ua-parser-js';
import { Request } from 'express';

import { JwtService } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '@/database/prisma.service';

import * as bcrypt from 'bcrypt';
import { randomUUID } from 'node:crypto';

import { RegisterDto } from '../dto/register.dto';
import { SignInDto } from '../dto/sign-in.dto';

import { UsersRepository } from '@/modules/users/repository/users.repository';
import { ResponseUser } from '@/common/filters/response-user';
import { UserPayload } from '../types/user-payload';

@Injectable()
export class AuthService {
  constructor(
    private readonly configService: ConfigService,
    private readonly jwtService: JwtService,
    private readonly prisma: PrismaService,
    private readonly usersRepository: UsersRepository,
  ) {}

  // REGISTER
  async register(registerDto: RegisterDto, req: Request) {
    const existsUser = await this.usersRepository.findByEmail(
      registerDto.email,
    );

    if (existsUser) {
      throw new ConflictException('Usuário já cadastrado');
    }

    const hashedPassword = await bcrypt.hash(registerDto.password, 10);

    const user = await this.usersRepository.create({
      ...registerDto,
      password: hashedPassword,
    });

    const tokens = await this.generateTokens(user.id, req);

    return {
      message: 'Cadastrado com sucesso',
      ...tokens,
      user: ResponseUser.from(user),
    };
  }

  // SIGN IN
  async signIn(signInDto: SignInDto, req: Request) {
    const existsUser = await this.usersRepository.findByEmail(signInDto.email);

    if (!existsUser) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const isValid = await bcrypt.compare(
      signInDto.password,
      existsUser.password,
    );

    if (!isValid) {
      throw new UnauthorizedException('Credenciais inválidas');
    }

    const tokens = await this.generateTokens(existsUser.id, req);

    return {
      message: 'Logado com sucesso',
      ...tokens,
      user: ResponseUser.from(existsUser),
    };
  }

  // REFRESH TOKEN
  async refresh(refreshToken: string) {
    let payload: UserPayload;

    try {
      payload = await this.jwtService.verifyAsync<UserPayload>(refreshToken, {
        secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      });
    } catch {
      throw new UnauthorizedException('Refresh token inválido ou expirado');
    }

    const session = await this.prisma.refreshToken.findFirst({
      where: {
        token: refreshToken,
        userId: payload.sub,
        sessionId: payload.sessionId,
        revokedAt: null,
        expiresAt: {
          gt: new Date(),
        },
      },
    });

    if (!session) {
      throw new UnauthorizedException('Sessão inválida ou encerrada');
    }

    await this.prisma.refreshToken.update({
      where: { id: session.id },
      data: { lastActiveAt: new Date() },
    });

    const accessToken = await this.jwtService.signAsync(
      {
        sub: payload.sub,
        sessionId: payload.sessionId,
      },
      {
        secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
        expiresIn: '20m',
      },
    );

    return { accessToken };
  }

  // LOGOUT - ENCERRAR SESSÃO ATUAL
  async logout(refreshToken: string) {
    await this.prisma.refreshToken.updateMany({
      where: {
        token: refreshToken,
        revokedAt: null,
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return {
      message: 'Logout realizado com sucesso',
    };
  }

  // LOGOUT ALL - ENCERRAR TODAS AS SESSÕES
  async logoutAll(userId: string) {
    const result = await this.prisma.refreshToken.updateMany({
      where: {
        userId,
        OR: [{ revokedAt: null }, { revokedAt: { isSet: false } }],
      },
      data: {
        revokedAt: new Date(),
      },
    });

    return {
      message: 'Todas as sessões foram encerradas',
      revokedSessions: result.count,
    };
  }

  // BUSCAR INFORMAÇÕES DO DISPOSITIVO
  private getDeviceInfo(req: Request) {
    const userAgent = req.headers['user-agent'] ?? '';

    const parser = new UAParser(userAgent);
    const result = parser.getResult();

    return {
      userAgent,

      platform: req.headers['x-platform']?.toString() ?? 'UNKNOWN',
      appName: req.headers['x-app-name']?.toString() ?? 'UNKNOWN',
      appVersion: req.headers['x-app-version']?.toString() ?? 'UNKNOWN',

      deviceName:
        result.device.model ??
        result.device.vendor ??
        result.os.name ??
        'Dispositivo desconhecido',

      deviceType: result.device.type ?? 'desktop',
      browser: result.browser.name ?? 'Desconhecido',
      operatingSystem: result.os.name ?? 'Desconhecido',
      ipAddress: req.ip,
    };
  }

  // GENERATE TOKENS
  private async generateTokens(userId: string, req: Request) {
    const sessionId = randomUUID();

    const payload: UserPayload = {
      sub: userId,
      sessionId,
    };

    const accessToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_ACCESS_SECRET'),
      expiresIn: '20m',
    });

    const refreshToken = await this.jwtService.signAsync(payload, {
      secret: this.configService.getOrThrow<string>('JWT_REFRESH_SECRET'),
      expiresIn: '20d',
    });

    const deviceInfo = this.getDeviceInfo(req);

    await this.prisma.refreshToken.create({
      data: {
        token: refreshToken,
        sessionId,
        userId,
        ...deviceInfo,
        expiresAt: new Date(Date.now() + 20 * 24 * 60 * 60 * 1000),
      },
    });

    return {
      accessToken,
      refreshToken,
    };
  }
}
