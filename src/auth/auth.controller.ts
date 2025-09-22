import {
  Body,
  Controller,
  HttpCode,
  HttpStatus,
  Post,
  Req,
} from '@nestjs/common';
import { LoginDto } from './dto/loginDto';
import { AuthService } from './auth.service';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(@Body() dto: LoginDto) {
    const result = await this.authService.Login(dto);
    if (!result) {
      return new StandardResponseDto(
        'error',
        `Error while trying to login`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'User Login successfully',
      result,
    );
  }

  @Post('logout')
  @HttpCode(HttpStatus.OK)
  async handleLogout(@Body() body: { id: string }) {
    const result = await this.authService.logout(body.id);
    return new StandardResponseDto(
      'success',
      'User Logout successfully',
      result,
    );
  }

  @Post('refresh-token')
  @HttpCode(HttpStatus.OK)
  async handleRefreshToken(
    @Body() body: { userId: string; refreshToken: string },
  ) {
    const result = await this.authService.refreshToken(
      body.userId,
      body.refreshToken,
    );
    return new StandardResponseDto(
      'success',
      'User Login successfully',
      result,
    );
  }
}
