import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  HttpStatus,
  Query,
  BadRequestException,
  UnauthorizedException,
  UseGuards,
} from '@nestjs/common';
import { OpenPixService } from './open-pix.service';
import { WebhookPayload } from './types/webhook-payload';
import {
  CHARGE_COMPLETED,
  CHARGE_EXPIRED,
  TEST_WEBHOOK,
} from './constants/webhook-events.constants';
import { z } from 'zod';
import { User } from 'src/decorators/user.decorator';
import { User as PrivyUser } from '@privy-io/server-auth';
import { UsersService } from 'src/users/users.service';
import { Roles } from 'src/constants/roles.constant';
import { AuthGuard } from 'src/auth/auth.guard';

@Controller('open-pix')
export class OpenPixController {
  constructor(
    private readonly openPixService: OpenPixService,
    private readonly userService: UsersService,
  ) {}

  @Post('generate-charge')
  async create(@Body() body: any) {
    const { success, data } = z
      .object({
        customer: z.string(),
        amount: z.coerce.number(),
      })
      .safeParse(body);

    if (!success) {
      throw new BadRequestException('Invalid request');
    }

    const { customer, amount } = data;
    return await this.openPixService.create({ customer, amount });
  }

  @Post('webhook')
  chargeCompleted(@Body() body: WebhookPayload) {
    // TODO validate headers
    // Webhook requires to return 200 to confirm the url is valid
    if (body.evento === TEST_WEBHOOK) return HttpStatus.OK;

    switch (body.event) {
      case CHARGE_COMPLETED:
        this.openPixService.processChargeCompleted(body);
        break;
      case CHARGE_EXPIRED:
        this.openPixService.processChargeExpired(body);
        break;
    }
  }

  @Get('charge/:correlationID')
  findOne(@Param('correlationID') correlationID: string) {
    return this.openPixService.findOne({
      where: {
        correlationId: correlationID,
      },
    });
  }

  @Get('calculate-token-cost')
  calculateTokenCost(@Query('amount') amount: number) {
    return this.openPixService.calculateTokenAmountCost(amount);
  }

  @UseGuards(AuthGuard)
  @Post('update-token-price')
  async updateTokenPrice(@Body() body: any, @User() privyUser: PrivyUser) {
    const { success, data } = z
      .object({
        price: z.string(),
      })
      .safeParse(body);

    if (!success) {
      throw new BadRequestException('Invalid request');
    }
    const user = await this.userService.findUnique({
      where: { privyId: privyUser.id },
    });

    if (!user || !user.roles.includes(Roles.ADMIN)) {
      throw new UnauthorizedException();
    }

    const { price } = data;
    return this.openPixService.updateTokenPrice(price);
  }
  @UseGuards(AuthGuard)
  @Post('update-min-purchase-amount')
  async updateMinPurchaseAmount(@Body() body: any, @User() privyUser: PrivyUser) {
    const { success, data } = z
      .object({
        amount: z.string(),
      })
      .safeParse(body);

    if (!success) {
      throw new BadRequestException('Invalid request');
    }
    const user = await this.userService.findUnique({
      where: { privyId: privyUser.id },
    });

    if (!user || !user.roles.includes(Roles.ADMIN)) {
      throw new UnauthorizedException();
    }

    const { amount } = data;
    return this.openPixService.updateMinPurchaseAmount(amount);
  }

  @UseGuards(AuthGuard)
  @Post('update-access-price')
  async updateAccessPrice(@Body() body: any, @User() privyUser: PrivyUser) {
    const { success, data } = z
      .object({
        price: z.string(),
      })
      .safeParse(body);

    if (!success) {
      throw new BadRequestException('Invalid request');
    }
    const user = await this.userService.findUnique({
      where: { privyId: privyUser.id },
    });

    if (!user || !user.roles.includes(Roles.ADMIN)) {
      throw new UnauthorizedException();
    }

    const { price } = data;
    return this.openPixService.updateAccessPrice(price);
  }
}
