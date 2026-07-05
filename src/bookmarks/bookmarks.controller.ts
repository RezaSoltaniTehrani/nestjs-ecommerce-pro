import {
  Controller,
  Get,
  Post,
  Body,
  BadRequestException,
  UseGuards,
  Patch,
  Param,
  Query,
  Delete,
} from '@nestjs/common';
import { BookmarksService } from './bookmarks.service';
import {
  createBookmarkSchema,
  CreateBookmarkSchema,
} from './schemas/create-bookmark';
import { AuthGuard } from 'src/auth/auth.guard';
import { User } from 'src/decorators/user.decorator';
import { User as PrivyUser } from '@privy-io/server-auth';
import { Prisma } from '@prisma/client';
import { z } from 'zod';

@UseGuards(AuthGuard)
@Controller('bookmarks')
export class BookmarksController {
  constructor(private readonly bookmarksService: BookmarksService) {}

  @Post()
  async create(@User() user: PrivyUser, @Body() body: CreateBookmarkSchema) {
    const { data, success, error } =
      await createBookmarkSchema.safeParseAsync(body);

    if (!success) {
      throw new BadRequestException(error.format());
    }
    const { name } = data;
    const bookmark = await this.bookmarksService.create({
      data: {
        name,
        user: { connect: { privyId: user.id } },
      },
    });

    return { bookmark };
  }

  @Delete(':id/posts/:postId')
  removePostFromBookmark(
    @Param('id') id: string,
    @Param('postId') postId: string,
    @User() user: PrivyUser,
  ) {
    return this.bookmarksService.update({
      where: { id, user: { privyId: user.id } },
      data: { posts: { disconnect: { id: postId } } },
    });
  }

  @Get()
  findAll(
    @User() user: PrivyUser,
    @Query() query: Prisma.BookmarkFindManyArgs,
  ) {
    const schema = z.object({
      where: z.custom<Prisma.BookmarkFindManyArgs['where']>(),
      take: z.coerce.number(),
      skip: z.coerce.number(),
    });
    const { success, data, error } = schema.safeParse(query);
    if (!success) {
      throw new BadRequestException(error.format());
    }
    const { where, take, skip } = data;

    return this.bookmarksService.findMany({
      where: { user: { privyId: user.id }, ...where },
      include: {
        posts: {
          select: {
            id: true,
            title: true,
            brief: true,
            readTime: true,
            createdAt: true,
          },
        },
      },
      take: take,
      skip: skip,
    });
  }

  @Get(':id')
  findUnique(@User() user: PrivyUser, @Param('id') id: string) {
    return this.bookmarksService.findUnique({
      where: { id, user: { privyId: user.id } },
    });
  }

  @Patch('name/:id')
  updateName(
    @Param('id') id: string,
    @User() user: PrivyUser,
    @Body() body: { name: string },
  ) {
    return this.bookmarksService.update({
      where: { id, user: { privyId: user.id } },
      data: { name: body.name },
    });
  }
  @Patch(':id')
  addPostToBookmark(
    @Param('id') id: string,
    @User() user: PrivyUser,
    @Body() body: { postId: string },
  ) {
    return this.bookmarksService.update({
      where: { id, user: { privyId: user.id } },
      data: { posts: { connect: { id: body.postId } } },
    });
  }

  @Delete()
  remove(@Body() body: string[]) {
    return this.bookmarksService.deleteMany({
      where: { id: { in: body } },
    });
  }
}
