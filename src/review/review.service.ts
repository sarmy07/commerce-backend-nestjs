import { Injectable, NotFoundException, Query } from '@nestjs/common';
import { CreateReviewDto } from './dto/create-review.dto';
import { UpdateReviewDto } from './dto/update-review.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Review } from './entities/review.entity';
import { Repository } from 'typeorm';
import { Product } from 'src/product/entities/product.entity';
import { User } from 'src/user/entities/user.entity';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { createPaginationMeta } from 'src/common/pagination/pagination.utils';

@Injectable()
export class ReviewService {
  constructor(
    @InjectRepository(Review)
    private readonly reviewRepository: Repository<Review>,
    @InjectRepository(Product)
    private readonly productRepository: Repository<Product>,
  ) {}

  async create(dto: CreateReviewDto, user: User) {
    const product = await this.productRepository.findOne({
      where: {
        id: dto?.productId,
      },
      relations: ['reviews', 'reviews.user'],
    });
    if (!product) {
      throw new NotFoundException('product not found');
    }

    const alreadyReviewed = product?.reviews.find(
      (r) => r.user && r.user.id === user.id,
    );
    if (alreadyReviewed) {
      throw new Error('you already reviewed this product');
    }

    const review = this.reviewRepository.create({
      ...dto,
      user,
      product,
    });
    await this.reviewRepository.save(review);

    // Update product stats
    product.numReviews = product.reviews.length + 1;
    product.averageRating =
      (product.reviews.reduce((sum, r) => sum + r.rating, 0) + dto.rating) /
      product.numReviews;

    await this.productRepository.save(product);
    return {
      id: review.id,
      comment: review.comment,
      rating: review.rating,
      userId: review.user.id,
      productId: review.product.id,
      createdAt: review.createdAt,
    };
  }

  async getByProduct(productId: string) {
    return this.reviewRepository.find({
      where: { product: { id: productId } },
      relations: ['user'],
      order: { createdAt: 'DESC' },
    });
  }

  async findAll(query: QueryDto) {
    const { page, limit } = query;
    const skip = (page - 1) * limit;

    const [reviews, total] = await this.reviewRepository.findAndCount({
      take: limit,
      skip,
    });

    return {
      data: reviews,
      meta: createPaginationMeta(total, page, limit),
    };
  }

  async findOne(id: string) {
    const review = await this.reviewRepository.findOne({
      where: {
        id,
      },
    });
    if (!review) {
      throw new NotFoundException('review not found');
    }
    return review;
  }

  update(id: string, dto: UpdateReviewDto) {
    return `This action updates a #${id} review`;
  }

  async remove(id: string) {
    const review = await this.reviewRepository.findOne({
      where: { id },
    });
    if (!review) {
      throw new NotFoundException('no review found');
    }
    const deleteReview = await this.reviewRepository.delete(review);
    return deleteReview;
  }
}
