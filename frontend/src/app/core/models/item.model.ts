import { Category } from './category.model';

export interface Item {
  _id: string;
  name: string;
  description: string;
  price: number;
  quantity?: number; // Only present/visible for Manager!
  category: Category | { _id: string; name: string } | string;
  imageUrl?: string;
  isAvailable?: boolean;
  inStock?: boolean; // For public users
  createdAt?: string;
  updatedAt?: string;
}
