import { Field, InputType } from '@nestjs/graphql';
import { IsEmail, IsString, MinLength } from 'class-validator';

@InputType()
export class CrerateUserInputDto {
  @Field()
  @IsString()
  username: string;
  @Field()
  @IsString()
  @IsEmail()
  email: string;
  @Field()
  @IsString()
  @MinLength(3)
  password: string;
}