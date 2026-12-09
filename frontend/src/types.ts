export type ProductCategory = 'todos' | 'classicos' | 'pasteis' | 'churros';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  categoryLabel: string;
  price: number;
  description: string;
  image: string;
  /** Vídeo vertical (9:16) opcional para o Reels; sem ele, a foto ganha zoom animado. */
  video?: string;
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
