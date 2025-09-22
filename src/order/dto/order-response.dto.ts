export class OrderItemResponseDto {
  productId: string;
  productName: string;
  quantity: number;
}

export class OrderResponseDto {
  id: string;
  totalPrice: number;
  status: string;
  items: OrderItemResponseDto[];
}
