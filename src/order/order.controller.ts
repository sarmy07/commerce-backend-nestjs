import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
  HttpCode,
  HttpStatus,
  Query,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { Role } from 'src/auth/enums/role.enum';
import { Roles } from 'src/auth/decorators/role';
import { JwtRoleGuard } from 'src/auth/guard/jwt.role.guard';
import { RolesGuard } from 'src/auth/guard/roles.guard';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { QueryDto } from 'src/common/pagination/dto/queryDto';
import { StandardResponseDto } from 'src/shared/dto/output/standard-response.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Post()
  @HttpCode(HttpStatus.OK)
  async placeOrder(@Req() req) {
    const order = await this.orderService.placeOrder(req.user.id);
    if (!order) {
      return new StandardResponseDto(
        'error',
        `Error while making this order`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Order fetched successfully',
      order,
    );
  }

  @Roles(Role.User)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Get()
  @HttpCode(HttpStatus.OK)
  async getUserOrders(@Req() req) {
    const userOrders = await this.orderService.getUserOrders(req.user.id);
    if (!userOrders) {
      return new StandardResponseDto(
        'error',
        `Orders not found at the moment`,
        null,
      );
    }
    return new StandardResponseDto(
      'success',
      'Orders fetched successfully',
      userOrders,
    );
  }

  @Roles(Role.Admin)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Get('admin/all')
  @HttpCode(HttpStatus.OK)
  async getAllOrders(@Query() query: QueryDto) {
    const result = await this.orderService.getAllOrders(query);

    return new StandardResponseDto(
      'success',
      'Order fetched successfully',
      result.data,
      result.meta,
    );
  }

  @Roles(Role.Admin)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Patch('admin/:id/status')
  @HttpCode(HttpStatus.OK)
  async updateOrderStatus(
    @Param('id') orderId: string,
    @Body() dto: UpdateOrderStatusDto,
  ) {
    const updatedOrder = await this.orderService.updateOrderStatus(
      orderId,
      dto,
    );
    if (!updatedOrder) {
      return new StandardResponseDto(
        'error',
        `Error while updating thet status of this order`,
        null,
      );
    }

    return new StandardResponseDto(
      'success',
      'Order status updated successfully',
      updatedOrder,
    );
  }

  @Roles(Role.Admin)
  @UseGuards(JwtRoleGuard, RolesGuard)
  @Patch('cancel/:orderId')
  @HttpCode(HttpStatus.OK)
  async cancelOrder(@Param('orderId') orderId: string, @Req() req) {
    const order = await this.orderService.cancelOrder(orderId, req.user.id);
    if (!order) {
      return new StandardResponseDto(
        'error',
        `Error while canceling this order`,
        null,
      );
    }

    return new StandardResponseDto(
      'error',
      `Order canceled successsfully`,
      order,
    );
  }
}
