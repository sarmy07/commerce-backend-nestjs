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
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { JwtRoleGuard } from 'src/auth/guard/jwt.role.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { Roles } from 'src/auth/decorators/role';
import { Role } from 'src/auth/enums/role.enum';
import { RemoveFromCartDto } from './dto/remove-from-cart.dto';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';

@Controller('cart')
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Post('add')
  @HttpCode(HttpStatus.OK)
  async addToCart(@Req() req: any, @Body() dto: AddToCartDto) {
    const cart = await this.cartService.addToCart(req.user.id, dto);
    return new StandardResponseDto(
      'success',
      'Product successfully added to cart',
      cart,
    );
  }

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Post('remove')
  @HttpCode(HttpStatus.OK)
  async removeFromeCart(@Req() req: any, @Body() dto: RemoveFromCartDto) {
    const cart = await this.cartService.removeFromCart(req.user.id, dto);
    return new StandardResponseDto(
      'success',
      'Product successfully removed to cart',
      cart,
    );
  }

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Delete('clear')
  @HttpCode(HttpStatus.OK)
  async clearCart(@Req() req, userId: string) {
    // const userId = req.user.id;
    const clearCart = await this.cartService.clearCart(userId);
    return new StandardResponseDto(
      'success',
      'Cart has successfully been cleared',
      clearCart,
    );
  }
}
