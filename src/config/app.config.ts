export default () => ({
  port: process.env.PORT,
  privy: {
    appId: process.env.PRIVY_APP_ID,
    appSecret: process.env.PRIVY_APP_SECRET,
  },
  perplexity: {
    apiKey: process.env.PERPLEXITY_API_KEY,
  },
  groq: {
    apiKey: process.env.GROQ_API_KEY,
  },
  openPix: {
    appId: process.env.OPEN_PIX_APP_ID,
    baseUrl: process.env.OPEN_PIX_BASE_URL,
  },
  aws: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID,
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    region: process.env.AWS_REGION,
  },
  brapi: {
    baseUrl: process.env.BRAPI_BASE_URL,
    auth: process.env.BRAPI_AUTH,
  },
  alchemyRpcUrl: process.env.ALCHEMY_RPC_URL,
  privateKey: process.env.DEPLOYER_PRIVATE_KEY,
  saleContractAddress: process.env.SALE_CONTRACT_ADDRESS,
  discoveryContractAddress: process.env.DISCOVERY_CONTRACT_ADDRESS,
});
