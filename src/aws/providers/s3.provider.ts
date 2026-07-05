import { Provider } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { S3Client } from '@aws-sdk/client-s3';

export const S3_PROVIDER = 'S3_PROVIDER';

export type S3ClientProvider = S3Client;

export const S3Provider: Provider = {
  provide: S3_PROVIDER,
  inject: [ConfigService],
  useFactory: (configService: ConfigService) =>
    new S3Client({
      region: configService.get('aws.region'),
      credentials: {
        accessKeyId: configService.get('aws.accessKeyId'),
        secretAccessKey: configService.get('aws.secretAccessKey'),
      },
    }),
};
