import { Module } from '@nestjs/common';
import { ImageService } from './image.service';
import { CloudinaryProvider } from 'src/cloudinary/cloudinary.provider';

@Module({
  providers: [CloudinaryProvider, ImageService],
  exports: [CloudinaryProvider, ImageService],
})
export class ImageModule {}
