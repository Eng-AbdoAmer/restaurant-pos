export interface User {
  id: string;
  name: string;
  email: string;
  role: 'admin' | 'cashier' | 'kitchen';
  phone: string;
  isActive: boolean;
  hireDate: string;
}

export interface Setting {
  restaurantName: string;
  taxPercentage: number;
  currency: string;
  receiptFooter: string;
}

export interface MenuItem {
  id: string;
  name: string;
  category: string;
  price: number;
  image?: string;
}

export interface OrderItem extends MenuItem {
  quantity: number;
}

export interface Order {
  id: string;
  tableNumber: number;
  items: OrderItem[];
  status: 'pending' | 'preparing' | 'ready' | 'served' | 'cancelled';
  timestamp: string;
  total: number;
  type: 'dine_in' | 'takeaway';
}

export type ViewType = 'cashier' | 'kitchen' | 'manager';
