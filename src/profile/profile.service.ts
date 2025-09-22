import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProfileDto } from './dto/create-profile.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { Profile } from './entities/profile.entity';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { createPaginationMeta } from 'src/common/pagination/pagination.utils';

@Injectable()
export class ProfileService {
  @InjectRepository(Profile)
  private readonly profileRepository: Repository<Profile>;

  create(createProfileDto: CreateProfileDto) {
    return 'This action adds a new profile';
  }

  async findAll(query: QueryDto) {
    const { page, limit } = query;

    const skip = (page - 1) * limit;
    const [profile, total] = await this.profileRepository.findAndCount({
      take: limit,
      skip,
    });

    return {
      data: profile,
      meta: createPaginationMeta(total, page, limit),
    };
  }

  async findOne(id: string) {
    const profile = await this.profileRepository.findOne({
      where: {
        id,
      },
    });
    if (!profile) throw new NotFoundException('No profile found');
    return profile;
  }

  async update(id: string, dto: UpdateProfileDto) {
    const profile = await this.profileRepository.findOne({
      where: {
        id,
      },
    });
    if (!profile) throw new NotFoundException('No profile found');

    const updatedProfile = await this.profileRepository.update(id, dto);
    return updatedProfile;
  }

  remove(id: string) {
    return `This action removes a #${id} profile`;
  }
}
