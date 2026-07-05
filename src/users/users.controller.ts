import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  UseGuards,
  NotFoundException,
  Put,
  UseInterceptors,
  UploadedFile,
  ParseFilePipeBuilder,
  HttpStatus,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { Prisma } from '@prisma/client';
import { User } from 'src/decorators/user.decorator';
import { User as PrivyUser } from '@privy-io/server-auth';
import { AuthGuard } from 'src/auth/auth.guard';
import { UpdateUserDto } from './dto/update-user.dto';
import { FileInterceptor } from '@nestjs/platform-express';
import { S3Service } from 'src/aws/services/s3.service';

@Controller('users')
export class UsersController {
  constructor(
    private readonly usersService: UsersService,
    private readonly s3: S3Service,
  ) {}

  @Post()
  create(@Body() createUserDto: Prisma.UserCreateInput) {
    return this.usersService.create(createUserDto);
  }

  @UseGuards(AuthGuard)
  @Get('profile')
  async profile(@User() privyUser: PrivyUser) {
    return await this.usersService.findUnique({
      where: { privyId: privyUser.id },
    });
  }

  @Get(':privyId')
  findOne(@Param('privyId') privyId: string) {
    return this.usersService.findUnique({ where: { privyId } });
  }

  @Put()
  @UseGuards(AuthGuard)
  @UseInterceptors(FileInterceptor('file'))
  async update(
    @User() user: PrivyUser,
    @Body() updateUserDto: UpdateUserDto,
    @UploadedFile(
      new ParseFilePipeBuilder()
        .addMaxSizeValidator({
          maxSize: 5 * 1024 * 1024, // 5MB in bytes
        })
        .addFileTypeValidator({
          fileType: /(image\/jpeg|image\/png)$/, // Allow only JPEG and PNG images
        })
        .build({
          errorHttpStatusCode: HttpStatus.UNPROCESSABLE_ENTITY,
          fileIsRequired: false,
        }),
    )
    file?: Express.Multer.File,
  ) {
    const existingUser = await this.usersService.findUnique({
      where: { privyId: user.id },
    });
    if (!existingUser) {
      throw new NotFoundException('User not found');
    }

    // Check if username is already taken
    if (existingUser.username !== updateUserDto.username) {
      const existingUsername = await this.usersService.findFirst({
        where: { username: updateUserDto.username },
      });
      if (existingUsername) {
        throw new NotFoundException('Username already exists');
      }
    }
    // Copy existing values
    let profileImage = {
      url: existingUser.profileImageUrl,
      key: existingUser.profileImageFileKey,
    };

    if (file) {
      // Delete existing file if it exists
      if (profileImage.key) {
        await this.s3.deleteFile(profileImage.key);
      }
      // Upload new file
      profileImage = await this.s3.uploadFile(file);
    }

    return this.usersService.update({
      where: { privyId: user.id },
      data: {
        ...updateUserDto,
        // Update profile image with old and new values if overwritten
        profileImageFileKey: profileImage.key,
        profileImageUrl: profileImage.url,
      },
    });
  }

  @Delete(':id')
  remove(@Param('privyId') privyId: string) {
    return this.usersService.delete({ privyId });
  }
}
