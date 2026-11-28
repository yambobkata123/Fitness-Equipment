export interface User {
  _id: string;
  name: string;
  email: string;
}

export interface Equipment {
  _id: string;
  name: string;
  description: string;
  brand: string;
  category: EquipmentCategory;
  condition: EquipmentCondition;
  price: number;
  discountPrice?: number | null;
  imageUrl: string;
  location: string;
  owner: Pick<User, '_id' | 'name'>;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentInput {
  name: string;
  description: string;
  brand: string;
  category: EquipmentCategory;
  condition: EquipmentCondition;
  price: number;
  discountPrice?: number | null;
  imageUrl: string;
  location: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

export interface EquipmentListResponse {
  items: Equipment[];
}

export interface EquipmentResponse {
  item: Equipment;
}

export type EquipmentCategory =
  | 'Cardio'
  | 'Strength'
  | 'Free Weights'
  | 'Accessories'
  | 'Recovery'
  | 'Apparel';

export type EquipmentCondition = 'New' | 'Like new' | 'Good' | 'Fair';
