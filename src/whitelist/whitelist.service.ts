import { Injectable } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { Prisma } from '@prisma/client';

@Injectable()
export class WhitelistService {
  constructor(private readonly prisma: PrismaService) {}

  findMany(params?: Prisma.WhitelistedFindManyArgs) {
    return this.prisma.whitelisted.findMany(params);
  }

  create(params: Prisma.WhitelistedCreateArgs) {
    return this.prisma.whitelisted.create(params);
  }

  findUnique(params: Prisma.WhitelistedFindUniqueArgs) {
    return this.prisma.whitelisted.findUnique(params);
  }

  update(params: Prisma.WhitelistedUpdateArgs) {
    return this.prisma.whitelisted.update(params);
  }

  delete(params: Prisma.WhitelistedDeleteArgs) {
    return this.prisma.whitelisted.delete(params);
  }
}
