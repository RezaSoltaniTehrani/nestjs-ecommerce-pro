import { Provider } from '@nestjs/common';
import { PrivyClient } from '@privy-io/server-auth';
import { ConfigService } from '@nestjs/config';

export const PRIVY_PROVIDER = 'PRIVY_PROVIDER';

export const PrivyProvider: Provider = {
  provide: PRIVY_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) =>
    new PrivyClient(
      configService.get('privy.appId'),
      configService.get('privy.appSecret'),
    ),
};
