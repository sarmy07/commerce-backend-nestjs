import {
  IsEmail,
  IsNotEmpty,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';
import { CreateProfileDto } from 'src/profile/dto/create-profile.dto';

export class CreateUserDto {
  @IsString()
  @IsNotEmpty()
  firstName: string;

  @IsString()
  @IsNotEmpty()
  lastName: string;

  @IsEmail()
  @IsNotEmpty()
  //   @MaxLength(100)
  email: string;

  //   @IsNotEmpty()
  //   @MaxLength(24)
  //   @IsString()
  //   username: string;

  @IsString()
  @IsNotEmpty()
  //   @MinLength(8)
  //   @MaxLength(100)
  password: string;

  @IsOptional()
  profile: CreateProfileDto;
}
