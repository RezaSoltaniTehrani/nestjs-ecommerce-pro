import {
  Injectable,
  Logger,
  NotFoundException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../services/prisma.service';
import { CreatePostInput } from '../models/create-post.input';
import { PerplexityTaskService } from './perplexity.service';

@Injectable()
export class PostsService {
  private readonly logger = new Logger(PostsService.name);
  constructor(
    private readonly prisma: PrismaService,
    @Inject(forwardRef(() => PerplexityTaskService))
    private perplexity: PerplexityTaskService,
  ) {}

  async updateRelevant(id: string) {
    const post = await this.prisma.post.findUnique({ where: { id } });
    if (!post) throw new NotFoundException('Post not found');
    return await this.prisma.post.update({
      where: { id },
      data: { relevant: !post.relevant ? 1 : 0 }, // Relevant needs to be Int to be able to order by it
    });
  }

  async handleViewPost(userId: string, postId: string) {
    const hasViewed = await this.prisma.postView.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });

    if (hasViewed) return;

    this.prisma.postView.create({
      data: {
        user: { connect: { id: userId } },
        post: { connect: { id: postId } },
      },
    });
  }

  async hasLiked(userId: string, postId: string) {
    const like = await this.prisma.postLike.findUnique({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });
    return !!like;
  }

  async likePost(userId: string, postId: string) {
    return this.prisma.postLike.create({
      data: {
        user: {
          connect: {
            id: userId,
          },
        },
        post: {
          connect: {
            id: postId,
          },
        },
      },
    });
  }

  async unlikePost(userId: string, postId: string) {
    return this.prisma.postLike.delete({
      where: {
        postId_userId: {
          postId,
          userId,
        },
      },
    });
  }

  create(data: Prisma.PostCreateInput) {
    try {
      return this.prisma.post.create({
        data,
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  async createPost(
    data: CreatePostInput,
    { fileKey, fileUrl, videoKey, videoUrl }: { fileUrl?: string; fileKey?: string,videoUrl?: string; videoKey?: string },
  ) {
    try {
      // use AI to generate brief
      const brief = await this.perplexity.generateBrief(data.content);
      return this.prisma.post.create({
        data: {
          ...data,
          slug: data.title.replace(' ', '-').toLowerCase(),
          brief,
          fileUrl,
          fileKey,
          videoUrl,
          videoKey,
        },
      });
    } catch (error) {
      this.logger.error(error);
    }
  }

  async findMany(params: Prisma.PostFindManyArgs) {
    return await this.prisma.post.findMany(params);
  }

  async postCount(params?: Prisma.PostCountArgs) {
    return this.prisma.post.count(params);
  }

  findOne(where: Prisma.PostWhereUniqueInput) {
    return this.prisma.post.findUnique({
      where,
      include: {
        likes: {
          select: {
            user: {
              select: {
                privyId: true,
              },
            },
          },
        },
        bookmarks: {
          select: {
            user: {
              select: {
                privyId: true,
              },
            },
          },
        },
        _count: {
          select: {
            likes: true,
            bookmarks: true,
          },
        },
      },
    });
  }

  update({
    where,
    data,
  }: {
    where: Prisma.PostWhereUniqueInput;
    data: Prisma.PostUpdateInput;
  }) {
    return this.prisma.post.update({
      where,
      data,
    });
  }

  remove(params: Prisma.PostDeleteArgs) {
    return this.prisma.post.delete(params);
  }
}
