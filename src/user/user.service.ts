import {
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { User } from './entities/user.entity';
import { IsNull, Repository } from 'typeorm';
import { InjectRepository } from '@nestjs/typeorm';
import { HashingProvider } from 'src/auth/provider/hashing.provider';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { createPaginationMeta } from 'src/common/pagination/pagination.utils';

@Injectable()
export class UserService {
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
    private hashingProvider: HashingProvider,
  ) {}

  async create(dto: CreateUserDto) {
    const { email } = dto;
    dto.profile = dto?.profile ?? [];
    // dto.profile = dto.profile ?? null;

    const userExits = await this.userRepository.findOne({
      where: {
        email,
      },
    });
    if (userExits) {
      throw new ConflictException('Email already taken');
    }

    const hashPassword = await this.hashingProvider.hashPassword(dto?.password);

    const user = this.userRepository.create({
      ...dto,
      password: hashPassword,
    });

    user.username = await this.generateUsernameForUsers(
      dto?.firstName,
      dto?.lastName,
    );
    return await this.userRepository.save(user);
  }

  async findAll(query: QueryDto) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [users, total] = await this.userRepository.findAndCount({
      take: limit,
      skip,
    });

    return {
      data: users,
      meta: createPaginationMeta(total, page, limit),
    };
  }

  async findOne(id: string): Promise<User | null> {
    const user = await this.userRepository.findOne({
      where: { id },
    });
    return user;
  }

  async update(id: string, updateUserDto: UpdateUserDto) {
    const user = await this.userRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('No user found');
    }
    const updatedUser = await this.userRepository.update(id, updateUserDto);
    return updatedUser;
  }

  async remove(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
    });
    if (!user) {
      throw new NotFoundException('No user found');
    }
    return await this.userRepository.delete(id);
  }

  async findUserByEmail(email: string) {
    const user = await this.userRepository.findOneBy({
      email,
    });
    return user;
  }

  async findUserByUsername(username: string) {
    const user = await this.userRepository.findOne({
      where: { username },
    });
    return user;
  }

  async findUserById(id: string) {
    const user = await this.userRepository.findOne({
      where: { id },
    });
    return user;
  }

  private async generateUsernameForUsers(firstName: string, lastName: string) {
    const baseUsername = `${firstName.toLowerCase()}-${lastName.toLowerCase()}`;
    let finalUsername = baseUsername;

    while (
      await this.userRepository.findOne({
        where: { username: finalUsername },
      })
    ) {
      finalUsername = `${baseUsername}_${Math.floor(Math.random() * 10)}`;
    }
    return finalUsername;
  }

  async updateUserWithUsername() {
    const users = await this.userRepository.find({
      where: { username: IsNull() },
    });

    for (const user of users) {
      user.username = await this.generateUsernameForUsers(
        user.firstName,
        user.lastName,
      );
      await this.userRepository.save(user);
    }
    return users;
  }
}
