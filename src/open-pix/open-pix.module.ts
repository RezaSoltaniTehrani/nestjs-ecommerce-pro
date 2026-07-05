import { Module } from '@nestjs/common';
import { OpenPixService } from './open-pix.service';
import { OpenPixController } from './open-pix.controller';
import { HttpModule } from '@nestjs/axios';
import { ConfigService } from '@nestjs/config';
import { PrismaService } from '../services/prisma.service';
import { WalletProvider } from './provider/wallet.provider';
import { WhitelistModule } from 'src/whitelist/whitelist.module';
import { UsersModule } from 'src/users/users.module';

@Module({
  imports: [
    WhitelistModule,
    UsersModule,
    HttpModule.registerAsync({
      inject: [ConfigService],
      useFactory: async (configService: ConfigService) => ({
        baseURL: configService.get('openPix.baseUrl'),
        headers: {
          Authorization: configService.get('openPix.appId'),
          'Content-Type': 'application/json',
        },
      }),
    }),
  ],
  controllers: [OpenPixController],
  providers: [OpenPixService, PrismaService, WalletProvider],
})
export class OpenPixModule {}
