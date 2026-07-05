import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createWalletClient, http } from 'viem';
import { privateKeyToAccount } from 'viem/accounts';
import { polygonAmoy } from 'viem/chains';

export const WALLET_PROVIDER = 'WALLET_PROVIDER';

export type WalletProvider = ReturnType<typeof createWalletClient>;

export const WalletProvider: Provider = {
  provide: WALLET_PROVIDER,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    return createWalletClient({
      transport: http(config.get('alchemyRpcUrl')),
      account: privateKeyToAccount(config.get('privateKey')),
      chain: polygonAmoy,
    });
  },
};
