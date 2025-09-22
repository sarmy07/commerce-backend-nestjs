import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { User } from 'src/user/entities/user.entity';
import { CartItem } from 'src/cart/entities/cart-item.entity';
import { Cart } from 'src/cart/entities/cart.entity';
import { Order } from './entities/order.entity';
import { OrderItem } from './entities/order-item.entity';
import { OrderStatus } from './enums/order-status.enums';
import { OrderResponseDto } from './dto/order-response.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { createPaginationMeta } from 'src/common/pagination/pagination.utils';

@Injectable()
export class OrderService {
  @InjectRepository(Order)
  private orderRepository: Repository<Order>;
  @InjectRepository(OrderItem)
  private orderItemRepository: Repository<OrderItem>;
  @InjectRepository(User)
  private userRepository: Repository<User>;
  @InjectRepository(CartItem)
  private cartItemRepository: Repository<CartItem>;
  @InjectRepository(Cart)
  private cartRepository: Repository<Cart>;

  async placeOrder(userId: string): Promise<OrderResponseDto> {
    const user = await this.userRepository.findOne({
      where: {
        id: userId,
      },
      relations: ['cart', 'cart.items', 'cart.items.product'],
    });
    //
    if (!user || !user.cart || user?.cart?.items.length === 0) {
      throw new BadRequestException();
    }

    const totalPrice = user.cart.items.reduce((sum, item) => {
      return sum + item.quantity * item?.product?.price;
    }, 0);

    const orderItems = user.cart.items.map((cartItem) =>
      this.orderItemRepository.create({
        product: cartItem.product,
        quantity: cartItem.quantity,
      }),
    );

    const order = this.orderRepository.create({
      user,
      totalPrice,
      status: OrderStatus.PENDING,
      items: orderItems,
    });

    // save order with items
    const savedOrder = await this.orderRepository.save(order);

    // clear the cart
    await this.cartItemRepository.remove(user.cart.items);
    return this.toOrderResponseDto(savedOrder);
  }

  async getUserOrders(userId: string) {
    return this.orderRepository.find({
      where: {
        user: {
          id: userId,
        },
      },
      order: { id: 'DESC' },
    });
  }

  async getAllOrders(query: QueryDto) {
    const { page, limit } = query;

    const skip = (page - 1) * 1;
    const [orders, total] = await this.orderRepository.findAndCount({
      take: limit,
      skip,
    });

    return {
      data: orders,
      meta: createPaginationMeta(total, page, limit),
    };
    // return this.orderRepository.find({
    //   order: { id: 'DESC' },
    // });
  }

  async updateOrderStatus(orderId: string, dto: UpdateOrderStatusDto) {
    const order = await this.orderRepository.findOne({
      where: { id: orderId },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    order.status = dto.status;
    return await this.orderRepository.save(order);
  }

  async cancelOrder(orderId: string, userId: string) {
    const order = await this.orderRepository.findOne({
      where: {
        id: orderId,
      },
      relations: ['user'],
    });

    if (!order) {
      throw new NotFoundException('order not found');
    }
    if (order.user.id !== orderId) {
      throw new BadRequestException('you can only cancel your own orders');
    }
    if (order.status !== OrderStatus.PENDING) {
      throw new BadRequestException('only pending orders can be canceled');
    }

    order.status = OrderStatus.CANCELLED;
    return await this.orderRepository.save(order);
  }

  private toOrderResponseDto(order: Order): OrderResponseDto {
    return {
      id: order.id,
      totalPrice: order.totalPrice,
      status: order.status,
      items: order.items.map((item) => ({
        productId: item.product.id,
        productName: item.product.name,
        quantity: item.quantity,
      })),
    };
  }

  // create(createOrderDto: CreateOrderDto) {
  //   return 'This action adds a new order';
  // }

  // findAll() {
  //   return `This action returns all order`;
  // }

  // findOne(id: number) {
  //   return `This action returns a #${id} order`;
  // }

  // update(id: number, updateOrderDto: UpdateOrderDto) {
  //   return `This action updates a #${id} order`;
  // }

  // remove(id: number) {
  //   return `This action removes a #${id} order`;
  // }
}
