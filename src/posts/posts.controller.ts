import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  UnauthorizedException,
  NotFoundException,
  Res,
  HttpStatus,
  Query,
  BadRequestException,
  Logger,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
} from '@nestjs/common';
import { PostsService } from './services/posts.service';
import { PerplexityTaskService } from './services/perplexity.service';
import { User } from 'src/decorators/user.decorator';
import { User as PrivyUser } from '@privy-io/server-auth';
import { UsersService } from 'src/users/users.service';
import { AuthGuard } from 'src/auth/auth.guard';
import { Response } from 'express';
import { z } from 'zod';
import { FileInterceptor } from '@nestjs/platform-express';
import { S3Service } from 'src/aws/services/s3.service';
import { Roles } from 'src/constants/roles.constant';

@Controller('posts')
export class PostsController {
  private readonly logger = new Logger(PostsController.name);
  constructor(
    private readonly postsService: PostsService,
    private readonly perplexityService: PerplexityTaskService,
    private readonly userService: UsersService,
    private readonly s3: S3Service,
  ) {}

  @UseGuards(AuthGuard)
  @Post()
  @UseInterceptors(FileInterceptor('file'))
  @UseInterceptors(FileInterceptor('video'))
  async create(
    @Body() createPostDto: any,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({
          maxSize: 10 * 1024 * 1024, // 10MB in bytes
        })
        .addFileTypeValidator({
          fileType: /(application\/pdf)$/, // Allow only PDF
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          fileIsRequired: false,
        }),
          )
          file?: Express.Multer.File,
          @UploadedFile(
            new ParseFilePipeBuilder()
        .addMaxSizeValidator({
          maxSize: 5 * 60 * 1024 * 1024, // 5-minute video in bytes (assuming 1MB/s bitrate)
        })
        .addFileTypeValidator({
          fileType: /(video\/mp4|video\/mpeg|video\/avi)$/, // Allow common video formats
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          fileIsRequired: false,
        }),
          )
          video?: Express.Multer.File,
        ) {
    try {
      const { title, content, categories } = z
        .object({
          title: z.string(),
          content: z.string(),
          categories: z.string().transform((it) => JSON.parse(it)),
        })
        .parse(createPostDto);

      let fileUrl = null;
      let videoUrl = null;

      if (file) {
        // Upload new file
        fileUrl = await this.s3.uploadFile(file);
      }
      if (video) {
        // Upload new file
        videoUrl = await this.s3.uploadFile(video);
      }
      return this.postsService.createPost(
        {
          title,
          content,
          categories,
        },
        {
          fileKey: fileUrl?.key,
          fileUrl: fileUrl?.url,
          videoKey: fileUrl?.key,
          videoUrl: fileUrl?.url,
        },
      );
    } catch (error) {
      console.log('error', error);
      throw error;
    }
  }

  @Get()
  async findAll(
    @Query()
    query: {
      skip: number;
      take: number;
      lastPostId: string;
      search: string;
      categories: string[];
    },
  ) {
    const parsedQuery = z
      .object({
        skip: z.coerce.number().optional(),
        take: z.coerce.number().optional(),
        lastPostId: z.string().optional(),
        search: z.string().optional(),
        categories: z
          .array(z.string())
          .optional()
          .transform((it) =>
            it.includes('Todos') ? [] : it.filter((it) => it !== 'Todos'),
          ),
      })
      .safeParse(query);

    if (!parsedQuery.success) {
      throw new BadRequestException(parsedQuery.error.message);
    }

    const { search, categories } = parsedQuery.data;

    const [posts, count] = await Promise.all([
      this.postsService.findMany({
        where: {
          ...(search
            ? {
                title: {
                  contains: search,
                },
              }
            : {}),
          ...(categories?.length && !categories.includes('Todos')
            ? {
                categories: {
                  hasSome: categories,
                },
              }
            : {}),
        },
        orderBy: [{ relevant: 'desc' }, { createdAt: 'desc' }],
        include: {
          likes: { select: { user: { select: { privyId: true } } } },
          _count: {
            select: {
              likes: true,
              views: true,
            },
          },
        },
        skip: parsedQuery.data.skip,
        take: parsedQuery.data.take,
        cursor: parsedQuery.data.lastPostId
          ? { id: parsedQuery.data.lastPostId }
          : undefined,
      }),
      this.postsService.postCount({
        where: {
          ...(search ? { title: { contains: search } } : {}),
          ...(categories?.length && !categories.includes('Todos')
            ? {
                categories: {
                  hasSome: categories,
                },
              }
            : {}),
        },
      }),
    ]);

    return { posts, count };
  }

  @Get('relevant')
  async findRelevant() {
    const [posts, count] = await Promise.all([
      this.postsService.findMany({
        where: {
          relevant: {
            gt: 0,
          },
        },
        orderBy: {
          createdAt: 'desc',
        },
        include: {
          likes: { select: { user: { select: { privyId: true } } } },
          _count: { select: { likes: true, views: true } },
        },
      }),
      this.postsService.postCount({
        where: {
          relevant: {
            gt: 0,
          },
        },
      }),
    ]);
    return { posts, count };
  }

  @Get(':slug')
  findOne(@Param('slug') slug: any) {
    return this.postsService.findOne({ slug });
  }

  @UseGuards(AuthGuard)
  @Post('like')
  async like(@Body() body: { postId: string }, @User() user: PrivyUser) {
    this.logger.log('Like post');
    const postId = body.postId;
    const userId = user.id;
    const [currentUser, post] = await Promise.all([
      this.userService.findUnique({
        where: { privyId: userId },
      }),
      this.postsService.findOne({ id: postId }),
    ]);

    if (!currentUser) {
      this.logger.error('User not found');
      throw new UnauthorizedException();
    }
    if (!post) {
      this.logger.error('Post not found');
      throw new NotFoundException();
    }

    const hasLiked = await this.postsService.hasLiked(currentUser.id, postId);

    if (hasLiked) {
      this.logger.log('User already liked post');
      return this.postsService.unlikePost(currentUser.id, postId);
    }
    this.logger.log('User liked post');
    return this.postsService.likePost(currentUser.id, postId);
  }

  @Post('generate')
  async generate() {
    try {
      return this.perplexityService.createPost();
    } catch (error) {
      console.log(error);
      throw error;
    }
  }

  @Patch(':id/relevant')
  async updateRelevant(@Param('id') id: string) {
    return await this.postsService.updateRelevant(id);
  }

  @UseGuards(AuthGuard)
  @Post(':id')
  view(@Param('id') id: string, @Res() res: Response, @User() user: PrivyUser) {
    this.postsService.handleViewPost(user.id, id);
    res.status(HttpStatus.OK).send();
  }

  @Patch(':id')
  update(@Param('id') id: any, @Body() updatePostDto: any) {
    return this.postsService.update({ where: { id }, data: updatePostDto });
  }

  @Delete(':id')
  @UseGuards(AuthGuard)
  async remove(@Param('id') id: any, @User() user: PrivyUser) {
    const currentUser = await this.userService.findUnique({
      where: { privyId: user.id },
    });
    const isAdmin = currentUser?.roles.includes(Roles.ADMIN);
    if (!isAdmin) throw new UnauthorizedException();
    return this.postsService.remove({ where: { id } });
  }
}
