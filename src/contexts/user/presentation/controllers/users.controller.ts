import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags, ApiUnauthorizedResponse } from '@nestjs/swagger';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { ErrorResponse } from '@/shared/presentation/dtos/error.response';
import type { Auth } from '../../infrastructure/auth';
import { UserResponse } from '../dtos/user.response';

@ApiTags('users')
@Controller('users')
export class UsersController {
  @Get('me')
  @ApiOperation({ summary: 'Get the signed-in user', operationId: 'getMe' })
  @ApiOkResponse({ type: UserResponse })
  @ApiUnauthorizedResponse({ type: ErrorResponse })
  me(@Session() { user }: UserSession<Auth>): UserResponse {
    const { id, name, email, emailVerified, image = null, weddingId = null } = user;
    return { id, name, email, emailVerified, image, weddingId };
  }
}
