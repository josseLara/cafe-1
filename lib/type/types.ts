export interface User {
  id: string;
  fullName: string;
  email: string;
  acceptedTerms: boolean;
  myProducts?: string[]; // IDs de productos
  stripeCustomerId?:string | null;
}

export interface ProductLocation {
  address: string;
  city: string;
  coordinates: number[]; // [lat, lng]
}

export interface Product {
  id: string;
  name: string;
  category: string;
  pricePerDay: number;
  description: string;
  productLocation: ProductLocation;
  owner: string | User; // ID del usuario
  isAvailable: boolean;
  images?: string[]; // Para la UI
  createdAt?: Date;
  updatedAt?: Date;
  isLiked?: boolean;
}

export interface AuthUser {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
}

export interface TokenPayload {
  userId: string;
  email: string;
  role: 'USER' | 'ADMIN';
  isRefreshToken?: boolean;
}

export interface LoginResponse {
  success: boolean;
  user: {
    id: string;
    email: string;
    name: string | null;
    role: 'USER' | 'ADMIN';
  };
  token: string;
}

export interface RefreshTokenResponse {
  success: boolean;
  token: string;
  user: {
    id: string;
    email: string;
    name: string | null;
    role: 'USER' | 'ADMIN';
  };
}