import {
  CanActivate,
  ExecutionContext,
  Injectable,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { UsersService } from 'src/users/users.service';
import { Request } from 'express';

@Injectable()
export class AuthGuard implements CanActivate {
  constructor(private readonly usersService: UsersService) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const request = context.switchToHttp().getRequest();
    const token = this.extractTokenFromHeader(request);

    if (!token) throw new UnauthorizedException();

    try {
      const verifiedPrivyUser = await this.usersService.verifyPrivyToken(token);

      const [privyUser, userExists] = await Promise.all([
        this.usersService.findPrivyUserById(verifiedPrivyUser.userId),
        this.usersService.findUnique({
          where: { privyId: verifiedPrivyUser.userId },
        }),
      ]);

      if (!userExists) {
        await this.usersService.create({ privyId: privyUser.id });
      }
      // Always returns the privy user not the backend user
      request['user'] = privyUser;
      return true;
    } catch (error) {
      throw new UnauthorizedException(error);
    }
  }

  private extractTokenFromHeader(request: Request): string | undefined {
    const [type, token] = request.headers.authorization?.split(' ') ?? [];
    return type === 'Bearer' ? token : undefined;
  }
}
