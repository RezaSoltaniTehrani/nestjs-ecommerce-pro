import { HttpService } from '@nestjs/axios';
import {
  HttpException,
  HttpStatus,
  Inject,
  Injectable,
  Logger,
} from '@nestjs/common';
import { async, catchError, firstValueFrom } from 'rxjs';
import { PrismaService } from '../services/prisma.service';
import { randomUUID } from 'node:crypto';
import * as currency from 'currency.js';
import axios, { AxiosError, AxiosInstance } from 'axios';
import { AdditionalInfo, ChargeResponse } from './types/pix-charge-response';
import { Prisma } from '@prisma/client';
import { WebhookPayload } from './types/webhook-payload';
import { createPublicClient, formatEther, http, parseEther } from 'viem';
import { polygon, polygonAmoy } from 'viem/chains';
import { WALLET_PROVIDER, WalletProvider } from './provider/wallet.provider';
import { ConfigService } from '@nestjs/config';
import { WhitelistService } from 'src/whitelist/whitelist.service';
import { isProduction } from 'src/utils/is-production.utils';
import { BrapiResponse } from './types/brapi-response';

@Injectable()
export class OpenPixService {
  private readonly logger = new Logger(OpenPixService.name);
  private readonly saleAddress: `0x${string}`;
  private readonly discoveryAddress: `0x${string}`;
  private brapi: AxiosInstance;

  constructor(
    private prisma: PrismaService,
    private http: HttpService,
    private config: ConfigService,
    private whitelistService: WhitelistService,
    @Inject(WALLET_PROVIDER) private wallet: WalletProvider,
  ) {
    this.saleAddress = this.config.get('saleContractAddress') as `0x${string}`;
    this.discoveryAddress = this.config.get(
      'discoveryContractAddress',
    ) as `0x${string}`;

    this.brapi = axios.create({
      baseURL: this.config.get('brapi.baseUrl'),
      headers: {
        Authorization: this.config.get('brapi.auth'),
      },
    });
  }

  async updateAccessPrice(price: string) {
    try {
      const hash = await this.wallet.writeContract({
        account: this.wallet.account,
        address: this.discoveryAddress,
        abi: [
          {
            type: 'function',
            name: 'updatePrice',
            inputs: [
              { name: 'newPrice', type: 'uint256', internalType: 'uint256' },
            ],
            outputs: [],
            stateMutability: 'nonpayable',
          },
        ],
        functionName: 'updatePrice',
        args: [parseEther(price)],
        chain: isProduction() ? polygon : polygonAmoy,
      });

      return hash;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        'Erro ao atualizar o preço do token',
        HttpStatus.BAD_REQUEST,
      );
    }
  }
  async updateTokenPrice(price: string) {
    try {
      const hash = await this.wallet.writeContract({
        account: this.wallet.account,
        address: this.saleAddress,
        abi: [
          {
            type: 'function',
            name: 'setPrice',
            inputs: [
              { name: '_price', type: 'uint256', internalType: 'uint256' },
            ],
            outputs: [],
            stateMutability: 'nonpayable',
          },
        ],
        functionName: 'setPrice',
        args: [parseEther(price)],
        chain: isProduction() ? polygon : polygonAmoy,
      });

      return hash;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        'Erro ao atualizar o preço do token',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async updateMinPurchaseAmount(amount: string) {
    try {
      const hash = await this.wallet.writeContract({
        account: this.wallet.account,
        address: this.saleAddress,
        abi: [
          {
            type: 'function',
            name: 'setMinPurchase',
            inputs: [
              {
                name: '_minPurchase',
                type: 'uint256',
                internalType: 'uint256',
              },
            ],
            outputs: [],
            stateMutability: 'nonpayable',
          },
        ],
        functionName: 'setMinPurchase',
        args: [parseEther(amount)],
        chain: isProduction() ? polygon : polygonAmoy,
      });
      return hash;
    } catch (error) {
      console.log(error);
      throw new HttpException(
        'Erro ao atualizar a quantidade mínima de compra',
        HttpStatus.BAD_REQUEST,
      );
    }
  }

  async calculateTokenAmountCost(amount: number) {
    const [tokenPrice, daiWorth] = await Promise.all([
      this.getTokenPrice(),
      this.getLatestUSDPrice(),
    ]);
    return currency(amount).multiply(tokenPrice).multiply(daiWorth).value;
  }

  private parseValueToCents(value: number) {
    return currency(value, { fromCents: false }).multiply(100).value;
  }

  async create({ customer, amount }: { customer: string; amount: number }) {
    const [whitelisted, tokenPrice, daiWorth] = await Promise.all([
      this.whitelistService.findUnique({
        where: {
          address: customer,
        },
      }),
      this.getTokenPrice(),
      this.getLatestUSDPrice(),
    ]);

    const isWhitelisted = whitelisted && !whitelisted.claimed;

    let value = 0;

    if (isWhitelisted)
      value = currency(whitelisted.amount).multiply(whitelisted.price).value;
    else value = currency(amount).multiply(tokenPrice).multiply(daiWorth).value;

    const body = {
      correlationID: randomUUID(),
      value: this.parseValueToCents(value),
      additionalInfo: [
        {
          key: 'Customer',
          value: customer,
        },
        {
          key: 'Tokens',
          value: isWhitelisted
            ? whitelisted.amount.toString()
            : amount.toString(),
        },
        {
          key: 'BRL/DAI',
          value: currency(daiWorth, { fromCents: false }).format({
            symbol: 'R$',
            precision: 2,
          }),
        },
      ],
    };

    const { data: charge } = await firstValueFrom(
      this.http.post<ChargeResponse>('charge', body).pipe(
        catchError((error: AxiosError) => {
          this.logger.error('OpenPix API Error:', {
            status: error.response?.status,
            data: error.response?.data,
            message: error.message,
          });
          throw new Error('Failed to create OpenPix charge');
        }),
      ),
    );

    const customerWallet = this.getCustomerFromAdditionalInfo(
      charge.charge.additionalInfo,
    );

    if (isWhitelisted) {
      await this.whitelistService.update({
        where: { id: whitelisted.id },
        data: { claimed: true },
      });
    }

    await this.prisma.charge.create({
      data: {
        customer: customerWallet,
        brCode: charge.brCode,
        correlationId: charge.correlationID,
        value: charge.charge.value,
        status: charge.charge.status,
        expiresAt: charge.charge.expiresDate,
        qrCodeImage: charge.charge.qrCodeImage,
        id: charge.charge.correlationID,
        log: charge as unknown as Prisma.InputJsonValue,
      },
    });

    return charge;
  }

  async update(params: Prisma.ChargeUpdateArgs) {
    await this.prisma.charge.update(params);
  }

  findOne(params: Prisma.ChargeFindUniqueArgs) {
    return this.prisma.charge.findUnique(params);
  }

  async processChargeCompleted(body: WebhookPayload) {
    await this.update({
      where: { correlationId: body.charge.correlationID },
      data: {
        status: body.charge.status,
        log: body as unknown as Prisma.InputJsonValue,
      },
    });

    const customer = this.getCustomerFromAdditionalInfo(
      body.charge.additionalInfo,
    );

    const tokens = this.getTokensFromAdditionalInfo(body.charge.additionalInfo);

    const daiWorth = this.getDaiWorthFromAdditionalInfo(
      body.charge.additionalInfo,
    );

    const parsedDaiWorth = currency(daiWorth, { fromCents: false }).value;

    await this.sendTokensToCustomer({
      customer,
      tokens,
      daiWorth: parsedDaiWorth.toString(),
      correlationID: body.charge.correlationID,
    });
  }

  private async sendTokensToCustomer({
    customer,
    tokens,
    daiWorth,
    correlationID,
  }: {
    customer: string;
    tokens: string;
    daiWorth: string;
    correlationID: string;
  }) {
    const { log } = await this.prisma.charge.findUnique({
      where: { correlationId: correlationID },
    });

    try {
      const hash = await this.wallet.writeContract({
        account: this.wallet.account,
        abi: [
          {
            type: 'function',
            name: 'send',
            inputs: [
              { name: 'to', type: 'address', internalType: 'address' },
              { name: 'amount', type: 'uint256', internalType: 'uint256' },
              { name: 'cost', type: 'uint256', internalType: 'uint256' },
            ],
            outputs: [],
            stateMutability: 'nonpayable',
          },
        ],
        address: this.saleAddress,
        functionName: 'send',
        args: [
          customer as `0x${string}`,
          parseEther(tokens),
          parseEther(daiWorth),
        ],
        chain: isProduction() ? polygon : polygonAmoy,
      });

      await this.prisma.charge.update({
        where: { correlationId: correlationID },
        data: {
          log: {
            log,
            txHash: hash,
          },
        },
      });
    } catch (error) {
      this.logger.error(
        `Error sending ${tokens} tokens to customer: ${customer}`,
      );
      await this.prisma.charge.update({
        where: { correlationId: correlationID },
        data: {
          log: {
            log,
            error,
          },
        },
      });
    }
  }

  private getTokensFromAdditionalInfo(additionalInfo: AdditionalInfo[]) {
    return additionalInfo.find((info) => info.key === 'Tokens')?.value;
  }

  private getDaiWorthFromAdditionalInfo(additionalInfo: AdditionalInfo[]) {
    return additionalInfo.find((info) => info.key === 'BRL/DAI')?.value;
  }

  async processChargeExpired(data: WebhookPayload) {
    await this.update({
      where: { correlationId: data.charge.correlationID },
      data: {
        status: data.charge.status,
        log: data as unknown as Prisma.InputJsonValue,
      },
    });
  }

  private getCustomerFromAdditionalInfo(additionalInfo: AdditionalInfo[]) {
    return additionalInfo.find((info) => info.key === 'Customer')?.value;
  }

  /**
   * @dev get the latest USD/BRL price
   * @returns the value of BRL for USD
   */
  async getLatestUSDPrice() {
    try {
      const { data, status } = await this.brapi.get<BrapiResponse>('currency', {
        params: {
          currency: 'USD-BRL',
        },
      });
      if (status !== HttpStatus.OK) {
        throw new HttpException(
          'Erro ao buscar cotação do dolar',
          HttpStatus.BAD_REQUEST,
        );
      }
      const usdPrice = data.currency[0].high;
      return parseFloat(usdPrice);
    } catch (error) {
      console.log(error);
    }
  }

  async getTokenPrice() {
    const client = createPublicClient({
      transport: http(this.config.get('alchemyRpcUrl')),
      chain: isProduction() ? polygon : polygonAmoy,
    });

    const price = await client.readContract({
      address: this.saleAddress,
      abi: [
        {
          type: 'function',
          name: 'price',
          inputs: [],
          outputs: [{ name: '', type: 'uint256', internalType: 'uint256' }],
          stateMutability: 'view',
        },
      ],
      functionName: 'price',
    });
    return parseFloat(formatEther(price));
  }
}
