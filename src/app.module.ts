import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PostsModule } from './posts/posts.module';
import { UsersModule } from './users/users.module';
import { AuthModule } from './auth/auth.module';
import { BookmarksModule } from './bookmarks/bookmarks.module';
import { GlobalModule } from './global.module';
import { OpenPixModule } from './open-pix/open-pix.module';
import { WhitelistModule } from './whitelist/whitelist.module';

@Module({
  imports: [
    GlobalModule,
    PostsModule,
    UsersModule,
    AuthModule,
    BookmarksModule,
    OpenPixModule,
    WhitelistModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
