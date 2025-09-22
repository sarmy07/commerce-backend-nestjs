import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post('auth/signup')
  @HttpCode(HttpStatus.CREATED)
  async create(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.create(createUserDto);
    if (!user) {
      return new StandardResponseDto(
        'error',
        `Error while creating User`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'User created successfully',
      user,
    );
  }

  @Get()
  async findAll(@Query() query: QueryDto) {
    const result = await this.userService.findAll(query);

    return new StandardResponseDto(
      'success',
      'Users fetched successfully',
      result.data,
      result.meta,
    );
  }

  @Get('backward-users')
  async updateUserWIthUsername() {
    const users = await this.userService.updateUserWithUsername();
    if (!users) {
      return new StandardResponseDto(
        'error',
        `Error backdating Users with usernames`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Backdate Users with username generated',
      users,
    );
  }

  @Get('username')
  async findByUsername(@Param('username') username: string) {
    const user = await this.userService.findUserByUsername(username);
    if (!user) {
      return new StandardResponseDto(
        'error',
        `User with ${username} not found`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'User fetched successfully',
      user,
    );
  }

  @Get('email')
  async findByEmail(@Param('email') email: string) {
    const user = await this.userService.findUserByUsername(email);
    if (!user) {
      return new StandardResponseDto(
        'error',
        `User with ${email} not found`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'User fetched successfully',
      user,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const user = await this.userService.findOne(id);
    if (!user) {
      return new StandardResponseDto(
        'error',
        `User with ${id} not found`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'User fetched successfully',
      user,
    );
  }

  @Patch(':id')
  async update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    const updatedUser = await this.userService.update(id, updateUserDto);
    if (!updatedUser) {
      return new StandardResponseDto(
        'error',
        `Error creating Sales Advisor`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'User found successfully',
      updatedUser,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const user = await this.userService.remove(id);

    if (!user) {
      return new StandardResponseDto(
        'error',
        `Error creating Sales Advisor`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'User deleted successfully',
      user,
    );
  }
}
