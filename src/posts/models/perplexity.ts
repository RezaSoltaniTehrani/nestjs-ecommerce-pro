import { Provider } from '@nestjs/common';
import { createPerplexity } from '@ai-sdk/perplexity';
import { ConfigService } from '@nestjs/config';

export const PERPLEXITY_PROVIDER = 'PERPLEXITY_PROVIDER';
export const PERPLEXITY_MODEL = 'sonar-pro';
export type PerplexityProvider = ReturnType<typeof createPerplexity>;

export const PerplexityProvider: Provider = {
  provide: PERPLEXITY_PROVIDER,
  inject: [ConfigService],
  useFactory: (config: ConfigService) => {
    return createPerplexity({
      apiKey: config.get('perplexity.apiKey'),
    });
  },
};
