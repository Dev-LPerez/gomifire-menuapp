export interface Product {
  id: string;
  name: string;
  category: string;
  imageUrl?: string;
  price: number;
  cost: number;
  discount: number;
  stock: number;
  order: number;
}

export interface CartItem {
  id: string;
  name: string;
  price: number;
  quantity: number;
  cost: number;
}

export interface Order {
  id: string;
  items: CartItem[];
  subtotal: number;
  deliveryFee: number;
  total: number;
  paymentMethod: 'Efectivo' | 'Transferencia';
  notes: string;
  receiverName: string;
  location: {
    latitude: number;
    longitude: number;
  } | null;
  createdAt: any; // Firestore Timestamp
  stockProcessed: boolean;
}

export interface Expense {
  id: string;
  description: string;
  amount: number;
  createdAt: any; // Firestore Timestamp
}

export interface MotoExpense {
  id: string;
  description: string;
  amount: number;
  createdAt: any; // Firestore Timestamp
}

export interface Settings {
  deliveryFeeActive: boolean;
}

export type ViewState = 'menu' | 'login' | 'admin';
