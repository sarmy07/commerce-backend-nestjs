import {
  BadRequestException,
  Injectable,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { AddToCartDto } from './dto/add-to-cart.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { User } from 'src/user/entities/user.entity';
import { Cart } from './entities/cart.entity';
import { Repository } from 'typeorm';
import { UserService } from 'src/user/user.service';
import { Product } from 'src/product/entities/product.entity';
import { CartItem } from './entities/cart-item.entity';
import { RemoveFromCartDto } from './dto/remove-from-cart.dto';

@Injectable()
export class CartService {
  @InjectRepository(Cart)
  private readonly cartRepository: Repository<Cart>;
  @InjectRepository(User)
  private userRepository: Repository<User>;
  @InjectRepository(Product)
  private productRepository: Repository<Product>;
  @InjectRepository(CartItem)
  private cartItemRepository: Repository<CartItem>;
  private readonly logger = new Logger(CartService.name);

  async addToCart(userId: string, dto: AddToCartDto) {
    this.logger.log(
      `User ${userId} wants to add product ${dto.productId} to cart`,
    );
    //
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: ['cart', 'cart.items'],
    });

    if (!user) throw new NotFoundException('user not found');

    if (!user.cart) {
      user.cart = this.cartRepository.create({ user, items: [] });
      await this.cartRepository.save(user.cart);
    }

    const cart = user.cart;
    const product = await this.productRepository.findOne({
      where: { id: dto.productId },
    });

    if (!product) throw new NotFoundException('product not found');

    const exists = cart.items.find((item) => item.product.id === dto.productId);
    if (exists) {
      exists.quantity += dto.quantity;
      await this.cartRepository.save(exists);
    } else {
      const newItem = this.cartItemRepository.create({
        cart,
        product,
        quantity: dto.quantity,
      });
      await this.cartItemRepository.save(newItem);
      cart.items.push(newItem);
    }
    this.logger.log(`User ${userId} added product ${dto.productId} to cart`);
    return this.cartRepository.findOne({
      where: { id: cart.id },
      relations: {
        items: { product: true },
        user: true,
      },
    });
  }

  async removeFromCart(userId: string, dto: RemoveFromCartDto) {
    this.logger.log(
      `User ${userId} wants to remove product ${dto.productId} from cart`,
    );

    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: {
        cart: {
          items: { product: true },
        },
      },
    });

    if (!user) throw new NotFoundException('user not found');
    if (!user.cart) throw new BadRequestException('Cart is Empty');

    const cart = user.cart;

    const item = cart.items.find((item) => item.product.id === dto.productId);
    if (!item) throw new NotFoundException('product not found');

    if (item.quantity > 1) {
      item.quantity -= 1;
      await this.cartItemRepository.save(item);
    } else {
      await this.cartItemRepository.remove(item);
      cart.items = cart.items.filter(
        (item) => item.product.id !== dto.productId,
      );
    }

    await this.cartRepository.save(cart);
    this.logger.log(
      `User ${userId}  removed product ${dto.productId} from cart`,
    );
    return this.cartRepository.findOne({
      where: { id: cart.id },
      relations: {
        items: { product: true },
        user: true,
      },
    });
  }

  async clearCart(userId: string) {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: ['cart', 'cart.items'],
    });

    if (!user || !user.cart) throw new NotFoundException('cart not found');

    const cart = user.cart;
    if (cart.items && cart.items.length > 0) {
      await this.cartItemRepository.remove(cart.items);
    }

    return 'cart cleared!';
  }
}
