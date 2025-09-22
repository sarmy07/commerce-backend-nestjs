import { IsEnum } from 'class-validator';
import { OrderStatus } from '../enums/order-status.enums';

export class UpdateOrderStatusDto {
  @IsEnum(OrderStatus)
  status: OrderStatus;
}
