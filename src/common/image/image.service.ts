// src/common/image/image.service.ts
import {
  Inject,
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { v2 as cloudinary } from 'cloudinary';
import { CloudinaryProvider } from 'src/cloudinary/cloudinary.provider';
import { Readable } from 'stream';
import { v2 as CloudinaryType } from 'cloudinary';

@Injectable()
export class ImageService {
  constructor(
    @Inject('Cloudinary') private readonly cloudinary: typeof CloudinaryType,
  ) {}

  uploadImage(file: Express.Multer.File): Promise<string> {
    return new Promise((resolve, reject) => {
      const uploadStream = this.cloudinary.uploader.upload_stream(
        { folder: 'products' },
        (error, result) => {
          if (error || !result)
            return reject(error || new Error('Upload failed'));
          resolve(result.secure_url);
        },
      );
      Readable.from(file.buffer).pipe(uploadStream);
    });
  }

  uploadImages(files: Express.Multer.File[]): Promise<string[]> {
    return Promise.all(files?.map((file) => this.uploadImage(file)));
  }

  // async deleteFile(publicId: string) {
  //   try {
  //     const result = await this.cloudinary.uploader.destroy(publicId);
  //     return result.result === 'ok';
  //   } catch (error) {}
  // }

  async deleteFile(publicId: string) {
    try {
      const result = await this.cloudinary.uploader.destroy(publicId);

      if (result.result === 'not found') {
        throw new NotFoundException(`File with ID ${publicId} not found`);
      }

      if (result.result !== 'ok') {
        throw new InternalServerErrorException(
          `Failed to delete file: ${result.result}`,
        );
      }

      return true;
    } catch (error) {
      // Re-throw if it's already a Nest exception
      if (
        error instanceof NotFoundException ||
        error instanceof InternalServerErrorException
      ) {
        throw error;
      }
      // Wrap unexpected errors
      throw new InternalServerErrorException(
        'Could not delete file from Cloudinary',
      );
    }
  }
}
