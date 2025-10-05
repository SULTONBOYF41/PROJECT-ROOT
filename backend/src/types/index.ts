export type Role = 'customer' | 'admin' | 'manager';

export type Source = 'in_store' | 'website' | 'mobile_app' | 'telegram' | 'other';

export interface Branch {
  id: string;
  name: string;
  address: string;
  phone?: string;
  isActive: boolean;
  createdAt: string;
}

export interface User {
  id: string;
  fullName: string;
  phoneNumber: string;
  email?: string;
  role: Role;
  branchId?: string | null;
  lastActiveAt?: string | null;
  createdAt: string;
  branchName?: string | null;
  signupSource?: Source;
}

export type OrderStatus = 'pending' | 'in_progress' | 'completed' | 'cancelled';

export interface OrderItem {
  id: string;
  orderId: string;
  productId: string;
  productName: string;
  quantity: number;
  unitPrice: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  userId: string;
  branchId: string;
  status: OrderStatus;
  totalAmount: number;
  note?: string | null;
  scheduledFor?: string | null;
  createdAt: string;
  updatedAt: string;
  source: Source;
  userName?: string;
  branchName?: string;
  items?: OrderItem[];
}

export interface PaginatedResult<T> {
  data: T[];
  total: number;
  page: number;
  pageSize: number;
}

export interface AdminUser {
  id: string;
  email: string;
  fullName: string;
  role: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  status?: OrderStatus;
  link?: string;
}
