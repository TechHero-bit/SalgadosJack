export type ProductCategory = 'todos' | 'fritos' | 'assados' | 'doces' | 'especiais';

export interface Product {
  id: string;
  name: string;
  category: 'fritos' | 'assados' | 'doces' | 'especiais';
  categoryLabel: string;
  price: number;
  description: string;
  image: string;
  badge?: string;
  isSpecial?: boolean;
  unit?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type DeliveryType = 'delivery' | 'pickup';

export interface OrderFormState {
  customerName: string;
  deliveryType: DeliveryType;
  address: string;
  neighborhood: string;
  notes: string;
}
