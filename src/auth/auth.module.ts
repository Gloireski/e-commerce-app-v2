// src/auth/auth.module.ts
import { forwardRef, Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { UsersModule } from 'src/users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { ConfigService } from '@nestjs/config';
import { UsersService } from 'src/users/users.service';
import { AuthController } from './auth.controller';
import { RolesGuard } from './decorators/roles.guard';
import { AuthGuard } from './auth.guards';

@Module({
  providers: [
    AuthService,
    AuthGuard,
    RolesGuard
  ],
  imports: [
    forwardRef(() => UsersModule),
    JwtModule.registerAsync({
      global: true,
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        secret: configService.get<string>('JWT_SECRET'),
        signOptions: {
          expiresIn: '24h',
        },
        global: true,
      })
    }),
  ],
  controllers: [AuthController],
  exports: [JwtModule, RolesGuard, AuthGuard]
})
export class AuthModule {}
