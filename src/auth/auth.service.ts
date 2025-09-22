import {
  forwardRef,
  Inject,
  Injectable,
  NotFoundException,
  UnauthorizedException,
} from '@nestjs/common';
import { LoginDto } from './dto/loginDto';
import { User } from 'src/user/entities/user.entity';
import { JwtService } from '@nestjs/jwt';
import { UserService } from 'src/user/user.service';
import { ConfigService } from '@nestjs/config';
import { HashingProvider } from './provider/hashing.provider';

export interface JWTToken {
  accessToken: string;
  refreshToken: string;
}

@Injectable()
export class AuthService {
  constructor(
    private readonly userService: UserService,
    private jwtService: JwtService,
    private configService: ConfigService,
    private hashingProvider: HashingProvider,
  ) {}

  async Login(dto: LoginDto) {
    const user = await this.userService.findUserByEmail(dto.email);
    if (!user) {
      throw new NotFoundException('User not found');
    }

    const validPass = await this.hashingProvider.comparePassword(
      dto.password,
      user.password,
    );

    if (!validPass) {
      throw new UnauthorizedException('Invalid credentails');
    }
    return this.getToken(user);
  }

  async logout(id: string): Promise<boolean> {
    await this.userService.update(id, { refreshToken: null });
    return true;
  }

  async refreshToken(
    id: string,
    refreshToken: string | null,
  ): Promise<JWTToken> {
    const user = await this.userService.findUserById(id);

    if (!user || !refreshToken || !user.refreshToken) {
      throw new UnauthorizedException('Access Denied');
    }

    const isMatch = await this.hashingProvider.comparePassword(
      refreshToken,
      user.refreshToken,
    );

    if (!isMatch) {
      throw new UnauthorizedException('Access Denied');
    }

    return this.getToken(user);
  }

  private async getToken(user: User) {
    const [accessToken, refreshToken] = await Promise.all([
      this.jwtService.signAsync(
        { sub: user.email, id: user.id, roles: [user.role] },
        {
          secret: this.configService.get('JWT_SECRET'),
          expiresIn: (
            this.configService.get<string>('JWT_SECRET_EXPIRES') || '1h'
          ).trim(),
        },
      ),
      this.jwtService.signAsync(
        { sub: user.email, id: user.id, roles: [user.role] },
        {
          secret: this.configService.get('JWT_REFRESH_SECRET'),
          expiresIn: (
            this.configService.get<string>('JWT_REFRESH_EXPIRES') || '1d'
          ).trim(),
        },
      ),
    ]);
    // hash refreshToken before saving
    const hashedRefresh = await this.hashingProvider.hashPassword(refreshToken);
    await this.userService.update(user.id, { refreshToken: hashedRefresh });

    return { accessToken, refreshToken };
  }
}
