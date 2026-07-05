import { z } from 'zod';

export function validate(config: Record<string, unknown>) {
  const envSchema = z.object({
    PORT: z.string().transform(Number),
    DATABASE_URL: z.string(),
    APP_ENV: z.enum(['development', 'production']).default('development'),
    PERPLEXITY_API_KEY: z.string(),
    GROQ_API_KEY: z.string(),
    PRIVY_APP_ID: z.string(),
    PRIVY_APP_SECRET: z.string(),
    OPEN_PIX_APP_ID: z.string(),
    OPEN_PIX_BASE_URL: z.string().url(),
    ALCHEMY_RPC_URL: z.string().url(),
    DEPLOYER_PRIVATE_KEY: z.string(),
    SALE_CONTRACT_ADDRESS: z.string(),
    DISCOVERY_CONTRACT_ADDRESS: z.string(),
    AWS_ACCESS_KEY_ID: z.string(),
    AWS_SECRET_ACCESS_KEY: z.string(),
    AWS_REGION: z.string(),
    // BRAPI_BASE_URL: z.string().url(),
    BRAPI_AUTH: z.string(),
  });

  const _env = envSchema.safeParse(config);

  if (!_env.success) {
    console.error(_env.error.format());
    throw new Error('Invalid environment variables.');
  }

  return _env.data;
}
