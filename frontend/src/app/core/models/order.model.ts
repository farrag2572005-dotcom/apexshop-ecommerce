export interface OrderItem {
  item: string | any;
  name: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface CustomerDetails {
  fullName: string;
  phone: string;
  email: string;
  address: string;
  customerNotes?: string;
}

export interface OrderNote {
  note: string;
  createdAt: string | Date;
}

export interface Order {
  _id: string;
  customer: CustomerDetails;
  items: OrderItem[];
  totalAmount: number;
  status: 'pending' | 'opened' | 'closed';
  paymentMethod?: 'cod' | 'stripe';
  paymentStatus?: 'pending' | 'paid' | 'failed';
  managerNotes?: OrderNote[] | OrderNote | string;
  deliveryMethod: string;
  createdAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalOrders: number;
  openOrders: number;
  closedOrders: number;
  totalItems: number;
  totalCategories: number;
  totalRevenue: number;
}
