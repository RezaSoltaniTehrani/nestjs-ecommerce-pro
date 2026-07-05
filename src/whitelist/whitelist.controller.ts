import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Query,
} from '@nestjs/common';
import { WhitelistService } from './whitelist.service';
import { z, ZodError } from 'zod';

@Controller('whitelist')
export class WhitelistController {
  constructor(private readonly whitelistService: WhitelistService) {}

  @Get()
  async findMany(@Query('take') take: number, @Query('skip') skip: number) {
    return await this.whitelistService.findMany({
      take,
      skip,
      orderBy: { createdAt: 'desc' },
    });
  }

  @Get(':address')
  async findUnique(@Param('address') address: string) {
    return await this.whitelistService.findUnique({ where: { address } });
  }

  @Post()
  async create(@Body() body: unknown) {
    try {
      const { address, name, email, price, amount } = z
        .object({
          address: z.string(),
          name: z.string(),
          email: z.string().email(),
          price: z.string(),
          amount: z.string(),
        })
        .required()
        .parse(body);

      return await this.whitelistService.create({
        data: { address, name, email, price, amount },
      });
    } catch (error) {
      if (error instanceof ZodError) {
        throw new BadRequestException(error.format());
      } else {
        throw new BadRequestException(error);
      }
    }
  }

  @Delete(':id')
  async delete(@Param('id') id: string) {
    return await this.whitelistService.delete({ where: { id } });
  }
}
