import { createParamDecorator, ExecutionContext } from '@nestjs/common';
import { User as PrivyUser } from '@privy-io/server-auth';

export const User = createParamDecorator<PrivyUser>(
  (data: unknown, ctx: ExecutionContext) => {
    const request = ctx.switchToHttp().getRequest();
    return request.user;
  },
);
