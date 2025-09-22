import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  HttpStatus,
  HttpCode,
  Query,
} from '@nestjs/common';
import { ProfileService } from './profile.service';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Roles } from 'src/auth/decorators/role';
import { Role } from 'src/auth/enums/role.enum';
import { JwtRoleGuard } from 'src/auth/guard/jwt.role.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';

@Controller('profile')
export class ProfileController {
  constructor(private readonly profileService: ProfileService) {}

  @Post()
  async create(@Body() createProfileDto: CreateProfileDto) {
    const profile = await this.profileService.create(createProfileDto);
    if (!profile) {
      return new StandardResponseDto(
        'error',
        `Error creating Sales Advisor`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Profile created successfully',
      profile,
    );
  }

  @Get()
  async findAll(@Query() query: QueryDto) {
    const result = await this.profileService.findAll(query);

    return new StandardResponseDto(
      'success',
      'Users fetched successfully',
      result.data,
      result.meta,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const profile = await this.profileService.findOne(id);
    if (!profile) {
      return new StandardResponseDto(
        'error',
        'Error while fetching profile',
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'Profile fetched successfully',
      profile,
    );
  }

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Patch(':id')
  @HttpCode(HttpStatus.OK)
  async update(
    @Param('id') id: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    const updatedProfile = await this.profileService.update(
      id,
      updateProfileDto,
    );
    if (!updatedProfile) {
      return new StandardResponseDto(
        'error',
        `User with ${id} not found`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'User fetched successfully',
      updatedProfile,
    );
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const profile = await this.profileService.remove(id);
    if (!profile) {
      return new StandardResponseDto(
        'error',
        `User with ${id} not found`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'User fetched successfully',
      profile,
    );
  }
}
