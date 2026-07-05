import { Inject, Injectable } from '@nestjs/common';
import {
  PutObjectCommand,
  GetObjectCommand,
  DeleteObjectCommand,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { S3_PROVIDER, S3ClientProvider } from '../providers/s3.provider';
import { ConfigService } from '@nestjs/config';
import { S3_BUCKET_NAME } from '../constants/s3.constants';
import { PrismaService } from '../../services/prisma.service';

@Injectable()
export class S3Service {
  private region: string;
  constructor(
    private config: ConfigService,
    private prisma: PrismaService,
    @Inject(S3_PROVIDER) private s3: S3ClientProvider,
  ) {
    this.region = this.config.get('aws.region');
  }

  private generateKey(file: Express.Multer.File) {
    const fileName = file.originalname.split('.')[0].replace(/[\s\/]/g, '-');
    return `${Date.now()}-${fileName}`;
  }

  async uploadFile(file: Express.Multer.File) {
    const key = this.generateKey(file);
    const command = new PutObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: key,
      Body: file.buffer,
    });

    await this.s3.send(command);

    // Generate a public URL for the uploaded file
    const url = `https://${S3_BUCKET_NAME}.s3.${this.region}.amazonaws.com/${key}`;
    await this.prisma.file.create({
      data: { key, url },
    });
    return { url, key };
  }

  async getFile(key: string) {
    const command = new GetObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: key,
    });

    // Generate a pre-signed URL for the file
    const url = await getSignedUrl(this.s3, command, { expiresIn: 3600 }); // URL expires in 1 hour
    return url;
  }

  async deleteFile(key: string) {
    const command = new DeleteObjectCommand({
      Bucket: S3_BUCKET_NAME,
      Key: key,
    });

    await Promise.all([
      this.s3.send(command),
      this.prisma.file.delete({
        where: { key },
      }),
    ]);
  }
}
