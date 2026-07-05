import { Module } from '@nestjs/common';
import { PrismaService } from '../services/prisma.service';
import { UsersModule } from 'src/users/users.module';
import { BookmarksController } from './bookmarks.controller';
import { BookmarksService } from './bookmarks.service';

@Module({
  imports: [UsersModule], // Needs to import UsersModule to use the AuthGuard
  controllers: [BookmarksController],
  providers: [BookmarksService, PrismaService],
  exports: [BookmarksService],
})
export class BookmarksModule {}
