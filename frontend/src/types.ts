export type ProductCategory = 'todos' | 'classicos' | 'pasteis' | 'churros';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  categoryLabel: string;
  /** Tabela de preço do produto: o preço sai do total da categoria (ver pricing.ts). */
  priceTier: PriceTier;
  description: string;
  image: string;
  /** Vídeo vertical (9:16) opcional para o Reels; sem ele, a foto ganha zoom animado. */
  video?: string;
  badge?: string;
  isSpecial?: boolean;
  /** Vendido só em múltiplos desta quantidade (ex.: o cento misto, de 100 em 100). */
  soldBy?: number;
}

export type PriceTier = 'classico' | 'especial';

export interface CartItem {
  product: Product;
  /** Unidades (salgados), não pacotes. */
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
