import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';

import { AppController } from './app.controller';

import { UsersModule } from './modules/users/users.module';
import { AuthModule } from './modules/auth/auth.module';
import { PrismaModule } from './database/prisma.module';
import { CategoriesModule } from './modules/categories/categories.module';
import { TransactionsModule } from './modules/transactions/transactions.module';
import { UserSettingsModule } from './modules/user-settings/user-settings.module';
import { UserDevicesModule } from './modules/user-devices/user-devices.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    UsersModule,
    AuthModule,
    PrismaModule,
    CategoriesModule,
    TransactionsModule,
    UserSettingsModule,
    UserDevicesModule,
  ],
  controllers: [AppController],
})
export class AppModule {}
