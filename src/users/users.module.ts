import { Module } from '@nestjs/common';
import { UsersService } from './users.service';
import { UsersController } from './users.controller';
import { PrismaService } from '../services/prisma.service';
import { PrivyProvider } from './providers/privy.provider';
import { AwsModule } from 'src/aws/aws.module';

@Module({
  imports: [AwsModule],
  controllers: [UsersController],
  providers: [UsersService, PrismaService, PrivyProvider],
  exports: [UsersService],
})
export class UsersModule {}
