import { Module } from '@nestjs/common';
import { PostsService } from './services/posts.service';
import { PostsController } from './posts.controller';
import { PrismaService } from '../services/prisma.service';
import { ScheduleModule } from '@nestjs/schedule';
import { PerplexityTaskService } from './services/perplexity.service';
import { PerplexityProvider } from './models/perplexity';
import { UsersModule } from 'src/users/users.module';
import { AwsModule } from 'src/aws/aws.module';

@Module({
  imports: [ScheduleModule.forRoot(), UsersModule, AwsModule],
  controllers: [PostsController],
  providers: [
    PostsService,
    PrismaService,
    PerplexityTaskService,
    PerplexityProvider,
  ],
})
export class PostsModule {}
