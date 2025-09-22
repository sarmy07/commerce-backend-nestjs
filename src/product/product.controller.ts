import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  HttpCode,
  HttpStatus,
  Query,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Head,
  UploadedFiles,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { Role } from 'src/auth/enums/role.enum';
import { Roles } from 'src/auth/decorators/role';
import { JwtRoleGuard } from 'src/auth/guard/jwt.role.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { FilesInterceptor } from '@nestjs/platform-express';
import { memoryStorage } from 'multer';

import { ImageService } from 'src/common/image/image.service';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';

@Controller('product')
export class ProductController {
  constructor(
    private readonly productService: ProductService,
    private readonly imageService: ImageService,
  ) {}

  @Roles(Role.Admin)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Post()
  @HttpCode(HttpStatus.CREATED)
  @UseInterceptors(
    FilesInterceptor('images', 5, {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 }, // 5MB
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async createNewProduct(
    @UploadedFiles() files: Express.Multer.File[],
    @Body() dto: CreateProductDto,
  ) {
    const imageUrls = await this.imageService.uploadImages(files);

    const product = await this.productService.create({
      ...dto,
      images: imageUrls,
    });
    if (!product) {
      return new StandardResponseDto(
        'error',
        `Error while creating Product`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Product created successfully',
      product,
    );
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async findAll(@Query() query: QueryDto) {
    const result = await this.productService.findAll(query);

    return new StandardResponseDto(
      'success',
      'Products fetched successfully',
      result.data,
      result.meta,
    );
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    const product = await this.productService.findOne(id);
    if (!product) {
      return new StandardResponseDto(
        'error',
        `Error while fetching product`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      `Product fetched successfully`,
      null,
    );
  }

  @Roles(Role.Admin)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Patch(':id')
  @UseInterceptors(
    FilesInterceptor('images', 5, {
      storage: memoryStorage(),
      limits: { fileSize: 5 * 1024 * 1024 },
      fileFilter: (req, file, cb) => {
        if (!file.mimetype.match(/\/(jpg|jpeg|png|webp)$/)) {
          return cb(
            new BadRequestException('Only image files are allowed'),
            false,
          );
        }
        cb(null, true);
      },
    }),
  )
  async updateProduct(
    @Param('id') id: string,
    @UploadedFiles() files: Express.Multer.File[],
    @Body() dto: UpdateProductDto,
  ) {
    let imageUrls = dto.images || [];

    if (files?.length) {
      const uploadedUrls = await this.imageService.uploadImages(files);
      imageUrls = [...imageUrls, ...uploadedUrls];
    }

    // const imageUrls = files?.length
    //   ? await this.imageService.uploadImages(files)
    //   : undefined;

    const updatedProduct = await this.productService.update(id, {
      ...dto,
      ...(imageUrls ? { images: imageUrls } : {}),
    });
    if (!updatedProduct) {
      return new StandardResponseDto(
        'error',
        `Error while creating User`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      `Product updated successfully`,
      updatedProduct,
    );
  }

  @Roles(Role.Admin)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Delete(':id')
  async remove(@Param('id') id: string) {
    const product = await this.productService.remove(id);
    if (!product) {
      return new StandardResponseDto(
        'error',
        `Error while creating User`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      `Product deleted successfully`,
      product,
    );
  }
}
