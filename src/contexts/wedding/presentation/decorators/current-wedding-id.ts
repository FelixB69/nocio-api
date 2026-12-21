import { createParamDecorator, type ExecutionContext } from '@nestjs/common';
import type { UserSession } from '@thallesp/nestjs-better-auth';
import type { Auth } from '@/contexts/user/infrastructure/auth';
import { WeddingNotFoundError } from '../../domain/errors/wedding.errors';

export const CurrentWeddingId = createParamDecorator((_: unknown, context: ExecutionContext) => {
  const { user } = context.switchToHttp().getRequest<UserSession<Auth>>();
  if (!user.weddingId) throw new WeddingNotFoundError();
  return user.weddingId;
});
