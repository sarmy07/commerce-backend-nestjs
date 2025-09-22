import { Injectable } from '@nestjs/common';
import { HashingProvider } from './hashing.provider';
import * as bcrypt from 'bcrypt';

@Injectable()
export class BcryptProvider extends HashingProvider {
  async hashPassword(password: string): Promise<string> {
    return await bcrypt.hash(password, 10);
  }

  async comparePassword(
    passsword: string,
    hashedPassword: string,
  ): Promise<boolean> {
    return await bcrypt.compare(passsword, hashedPassword);
  }
}
