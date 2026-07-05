import { Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../services/prisma.service';
@Injectable()
export class BookmarksService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.BookmarkCreateArgs) {
    return await this.prisma.bookmark.create(data);
  }

  async findMany(data?: Prisma.BookmarkFindManyArgs) {
    return await this.prisma.bookmark.findMany(data);
  }

  async findFirst(data: Prisma.BookmarkFindFirstArgs) {
    return await this.prisma.bookmark.findFirst(data);
  }

  async findUnique(data: Prisma.BookmarkFindUniqueArgs) {
    return await this.prisma.bookmark.findUnique(data);
  }

  async update(data: Prisma.BookmarkUpdateArgs) {
    return await this.prisma.bookmark.update(data);
  }

  async delete(data: Prisma.BookmarkDeleteArgs) {
    return await this.prisma.bookmark.delete(data);
  }

  async deleteMany(data: Prisma.BookmarkDeleteManyArgs) {
    return await this.prisma.bookmark.deleteMany(data);
  }
}
