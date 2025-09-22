import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import { ReviewService } from './review.service';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';
import { Roles } from 'src/auth/decorators/role';
import { JwtRoleGuard } from 'src/auth/guard/jwt.role.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Role } from 'src/auth/enums/role.enum';

@Controller('review')
export class ReviewController {
  constructor(private readonly reviewService: ReviewService) {}

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Post()
  @HttpCode(HttpStatus.OK)
  async create(@Body() dto: CreateReviewDto, @Req() req: any) {
    const review = await this.reviewService.create(dto, req.user);
    if (!review) {
      return new StandardResponseDto(
        'error',
        `Error while posting reviews`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Reviews Posted successfully',
      review,
    );
  }

  @Get('product/:productId')
  async getByProduct(@Param('productId') productId: string) {
    const productReviews = await this.reviewService.getByProduct(productId);

    if (!productReviews) {
      return new StandardResponseDto(
        'error',
        `Error while fetching reviews for product`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Reviews fetching successfully for products',
      productReviews,
    );
  }

  @Get()
  async findAll(@Query() query: QueryDto) {
    const result = await this.reviewService.findAll(query);
    if (!result) {
      return new StandardResponseDto(
        'error',
        `Error fetching all reviews`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'Reviews fetched successfully',
      result,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const review = await this.reviewService.findOne(id);
    if (!review) {
      return new StandardResponseDto(
        'error',
        `Error fetching reviews for product`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'Reviews fetched successfully',
      review,
    );
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateReviewDto: UpdateReviewDto) {
    return this.reviewService.update(id, updateReviewDto);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    const review = await this.reviewService.remove(id);
    if (!review) {
      return new StandardResponseDto(
        'error',
        `Review for product not found`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'Reviews deleted successfully',
      review,
    );
  }
}
