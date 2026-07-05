import appConfig from './config/app.config';
import { Global, Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { validate } from './config/env.validation';
import { PrismaService } from './services/prisma.service';

@Global()
@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      load: [appConfig],
      validate,
    }),
  ],
  providers: [PrismaService],
  exports: [PrismaService],
})
export class GlobalModule {}
