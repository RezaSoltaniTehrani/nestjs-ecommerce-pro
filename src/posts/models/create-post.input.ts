import { IsArray, IsNotEmpty, IsString } from 'class-validator';

export class CreatePostInput {
  @IsString()
  @IsNotEmpty()
  public title: string;

  @IsString()
  @IsNotEmpty()
  public content: string;

  @IsArray()
  @IsNotEmpty()
  public categories: string[];
}
