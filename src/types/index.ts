export type UserRole = 'customer' | 'admin' | 'super_admin';

export interface User {
  uuid: string;
  name: string;
  email: string;
  role: UserRole;
  is_active: boolean;
  created_at: string;
}

export interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  error: string | null;
}

export interface Category {
  id: number;
  name: string;
  description?: string;
  is_active: boolean;
  created_at: string;
}

export interface Product {
  uuid: string;
  id: number;
  name: string;
  slug: string;
  description: string;
  price: number;
  stock: number;
  category_id: number;
  category?: Category;
  image_url: string;
  meta_title?: string;
  meta_description?: string;
  meta_keywords?: string;
  created_by?: string;
  created_at: string;
  updated_at: string;
  category_name: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface ProductFilters {
  search: string;
  category_id: number | null;
  sort_by: 'price' | 'name' | 'created_at';
  sort_order: 'asc' | 'desc';
  min_price: number | null;
  max_price: number | null;
  page: number;
  limit: number;
}

export interface DashboardStats {
  totalProducts: number;
  totalUsers: number;
  totalCategories: number;
  totalOrders: number;
  recentProducts: Product[];
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  meta: PaginationMeta;
}
