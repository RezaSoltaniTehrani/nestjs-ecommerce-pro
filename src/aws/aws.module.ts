import { Module } from '@nestjs/common';
import { S3Service } from './services/s3.service';
import { S3Provider } from './providers/s3.provider';

@Module({
  providers: [S3Provider, S3Service],
  exports: [S3Service],
})
export class AwsModule {}
