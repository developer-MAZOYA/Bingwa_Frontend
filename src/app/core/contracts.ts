export type AccountRole = 'ADMIN' | 'STAFF' | 'CUSTOMER';

export interface Account {
  role: AccountRole;
  id: string;
  name: string;
  phone: string;
  email: string | null;
  staff: boolean;
  active: boolean;
}
export interface Vehicle {
  id: string;
  make: string;
  model: string;
  year: number;
  price: number;
  mileage: number;
  fuel: string;
  transmission: string;
  imageUrl: string | null;
  state: string;
  demo: boolean;
  bodyType: string | null;
  description: string | null;
  instagramUrl: string | null;
  showroomPostId?: string | null;
}
export interface RequestCase {
  id: string;
  service: string;
  details: string;
  status: string;
  customerName: string;
  phone: string;
  createdAt: string;
  vehicleId: string | null;
}
export interface Quote {
  id: string;
  amount: number;
  details: string;
  status: string;
  expiresAt: string;
}
export interface RequestEvent {
  status: string;
  createdAt: string;
}
export interface SocialPost {
  id: string;
  title: string;
  url: string;
  published: boolean;
}
export interface Sale {
  id: string;
  vehicle: string;
  customer: string;
  phone: string;
  amount: number;
  recordedAt: string;
}
export interface VehicleForm {
  make: string;
  model: string;
  year: number | null;
  price: number | null;
  mileage: number | null;
  fuel: string;
  transmission: string;
  imageUrl: string;
  bodyType: string;
  description: string;
  instagramUrl: string;
  showroomPostId?: string | null;
}

export interface StockFilters {
  keyword: string;
  make: string;
  model: string;
  year: number | null;
  maxPrice: number | null;
  fuel: string;
  transmission: string;
  bodyType: string;
  sort: string;
}
