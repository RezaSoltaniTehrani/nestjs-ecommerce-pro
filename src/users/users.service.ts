import { Inject, Injectable } from '@nestjs/common';
import { PRIVY_PROVIDER } from './providers/privy.provider';
import { PrivyClient } from '@privy-io/server-auth';
import { PrismaService } from '../services/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class UsersService {
  constructor(
    @Inject(PRIVY_PROVIDER) private privy: PrivyClient,
    private prisma: PrismaService,
  ) {}

  async verifyPrivyToken(token: string) {
    return this.privy.verifyAuthToken(token);
  }

  async findPrivyUserById(id: string) {
    return await this.privy.getUserById(id);
  }

  async create(data: Prisma.UserCreateInput) {
    return await this.prisma.user.create({
      data,
    });
  }

  async findUnique({
    where,
    include,
  }: {
    where: Prisma.UserWhereUniqueInput;
    include?: Prisma.UserInclude;
  }) {
    return await this.prisma.user.findUnique({
      where,
      include,
    });
  }

  async findFirst({
    where,
    include,
  }: {
    where: Prisma.UserWhereInput;
    include?: Prisma.UserInclude;
  }) {
    return await this.prisma.user.findFirst({
      where,
      include,
    });
  }

  update({
    where,
    data,
  }: {
    where: Prisma.UserWhereUniqueInput;
    data: Prisma.UserUpdateInput;
  }) {
    return this.prisma.user.update({
      where,
      data,
    });
  }

  async delete(where: Prisma.UserWhereUniqueInput) {
    return await this.prisma.user.delete({
      where,
    });
  }
}
