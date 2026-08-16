// src/auth/decorators/auth.decorator.ts
import { applyDecorators, UseGuards } from '@nestjs/common';
import { UserRole } from 'src/users/entities/user.entity';
import { RolesGuard } from './roles.guard';
import { Roles } from './roles.decorators';
import { AuthGuard } from '../auth.guards';

export function Auth(...roles: UserRole[]) {
  return applyDecorators(
    UseGuards(AuthGuard, RolesGuard),
    Roles(...roles),
  );
}