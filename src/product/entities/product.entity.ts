import { CartItem } from 'src/cart/entities/cart-item.entity';
import { Review } from 'src/review/entities/review.entity';

import { Column, Entity, OneToMany, PrimaryGeneratedColumn } from 'typeorm';

export enum Category {
  CLOTHES = 'clothes',
  FASHION = 'fashion',
  KITCHEN = 'kitchen',
  ACCESSORIES = 'accessories',
  FURNITURE = 'furniture',
  GROCERIES = 'groceries',
  ELECTRONICS = 'electronics',
  SPORTS = 'sports',
}

@Entity()
export class Product {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column()
  name: string;

  @Column()
  price: number;

  @Column()
  description: string;

  @Column({
    type: 'enum',
    enum: Category,
  })
  category: Category;

  // @Column({ nullable: true })
  // imageUrl?: string;

  @Column('text', { array: true, nullable: true })
  images: string[];

  @OneToMany(() => CartItem, (cartitem) => cartitem.product)
  cartItems: CartItem[];

  @OneToMany(() => Review, (review) => review.product, {
    eager: true,
    cascade: true,
  })
  reviews: Review[];

  @Column({ type: 'float', default: 0 })
  averageRating: number;

  @Column({ type: 'int', default: 0 })
  numReviews: number;
}

// {
//   "name": "Wooden Dining Table",
//   "price": 120000,
//   "description": "A handcrafted wooden dining table perfect for family meals.",
//   "category": "furniture"
// }
