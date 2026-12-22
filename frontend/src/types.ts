export type ProductCategory = 'todos' | 'classicos' | 'pasteis' | 'churros';

export interface Product {
  id: string;
  name: string;
  category: Exclude<ProductCategory, 'todos'>;
  categoryLabel: string;
  /** Preço de uma unidade; o pacote custa unidade x quantidade (ver packPrice). */
  unitPrice: number;
  description: string;
  image: string;
  /** Vídeo vertical (9:16) opcional para o Reels; sem ele, a foto ganha zoom animado. */
  video?: string;
  badge?: string;
  isSpecial?: boolean;
  /** Pacotes que o cliente pode escolher; sem isto, vale PACK_SIZES. */
  packSizes?: readonly PackSize[];
}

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
