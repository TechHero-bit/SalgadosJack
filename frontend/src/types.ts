export type ProductCategory = 'todos' | 'classicos' | 'pasteis' | 'churros';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  categoryLabel: string;
  /** Tabela de preço do produto: define o valor de cada pacote (ver PACK_PRICES). */
  priceTier: PriceTier;
  description: string;
  image: string;
  /** Vídeo vertical (9:16) opcional para o Reels; sem ele, a foto ganha zoom animado. */
  video?: string;
  badge?: string;
  isSpecial?: boolean;
  /** Pacotes que o cliente pode escolher; sem isto, vale PACK_SIZES. */
  packSizes?: readonly PackSize[];
}

export type PriceTier = 'classico' | 'especial';

/** Quantidade de salgados em cada pacote vendido. */
export type PackSize = 25 | 50 | 100;

export interface CartItem {
  product: Product;
  packSize: PackSize;
  /** Quantos pacotes desse tamanho. */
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
