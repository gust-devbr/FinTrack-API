import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { ApiResponse, ApiTags } from '@nestjs/swagger';
import { type Request } from 'express';

import { AuthService } from '../service/auth.service';
import { BaseResponseDto } from '@/common/dtos/base-response.dto';

import {
  RefreshTokenDto,
  RefreshControllerResponse,
} from '../dto/response/response-tokens.dto';

import { RegisterDto } from '../dto/register.dto';
import { SignInDto } from '../dto/sign-in.dto';
import { ResponseAuthDto } from '../dto/response/response-auth.dto';
import { ResponseLogoutAllDto } from '../dto/response/response-logout-all.dto';

import { UserId } from '@/common/decorators/user-id.decorator';
import { AuthGuard } from '../guard/auth.guard';

@ApiTags('Auth')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiResponse({
    status: 201,
    description: 'Cadastrar usuário',
    type: ResponseAuthDto,
  })
  @HttpCode(HttpStatus.CREATED)
  @Post('register')
  async register(@Body() createAuthDto: RegisterDto, @Req() req: Request) {
    return await this.authService.register(createAuthDto, req);
  }

  @ApiResponse({
    status: 200,
    description: 'Logar usuário',
    type: ResponseAuthDto,
  })
  @HttpCode(HttpStatus.OK)
  @Post('sign-in')
  async signIn(@Body() signInDto: SignInDto, @Req() req: Request) {
    return await this.authService.signIn(signInDto, req);
  }

  @ApiResponse({
    status: 200,
    description: 'Refresh token',
    type: RefreshControllerResponse,
  })
  @HttpCode(HttpStatus.OK)
  @Post('refresh')
  async refresh(@Body() { refreshToken }: RefreshTokenDto) {
    return await this.authService.refresh(refreshToken);
  }

  @ApiResponse({
    status: 200,
    description: 'Sair da conta',
    type: BaseResponseDto,
  })
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @Post('logout')
  async logout(@Body() { refreshToken }: RefreshTokenDto) {
    return await this.authService.logout(refreshToken);
  }

  @ApiResponse({
    status: 200,
    description: 'Encerrar todas as sessões',
    type: ResponseLogoutAllDto,
  })
  @HttpCode(HttpStatus.OK)
  @UseGuards(AuthGuard)
  @Post('logout-all')
  async logoutAll(@UserId() userId: string) {
    return await this.authService.logoutAll(userId);
  }
}
