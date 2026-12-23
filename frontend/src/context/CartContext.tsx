import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, OrderFormState, PriceTier } from '../types';
import { PRODUCTS } from '../data/products';
import { MIN_ORDER_UNITS, TIERS, formatPrice, tierPrice } from '../data/pricing';

interface TierTotal {
  id: PriceTier;
  label: string;
  units: number;
  price: number;
}

interface CartContextType {
  /** Na ordem do cardápio. */
  items: CartItem[];
  quantityOf: (product: Product) => number;
  setQuantity: (product: Product, quantity: number) => void;
  /** Soma unidades e abre a sacola. */
  addToCart: (product: Product, units: number) => void;
  removeFromCart: (product: Product) => void;
  clearCart: () => void;
  totalUnits: number;
  /** Só as categorias que têm itens. */
  tierTotals: TierTotal[];
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  sendOrderViaWhatsApp: (formState: OrderFormState, whatsappNumber?: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// v3: unidades por sabor ({ id: unidades }). Sacolas antigas (v1 e v2) são descartadas.
const CART_STORAGE_KEY = 'salgados_jack_cart_v3';
const MAX_UNITS = 5000;

type Quantities = Record<string, number>;

const normalizeQuantity = (product: Product, quantity: number): number => {
  const units = Math.min(MAX_UNITS, Math.max(0, Math.floor(quantity) || 0));
  return product.soldBy ? Math.ceil(units / product.soldBy) * product.soldBy : units;
};

// Relê a sacola salva usando o cardápio atual: produto que saiu do cardápio não volta.
const loadSavedQuantities = (): Quantities => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '{}');
    return Object.fromEntries(
      PRODUCTS.map(p => [p.id, normalizeQuantity(p, Number(saved?.[p.id]))]).filter(([, n]) => n)
    );
  } catch {
    return {};
  }
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [quantities, setQuantities] = useState<Quantities>(loadSavedQuantities);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(quantities));
    } catch {
      // Ignore storage errors
    }
  }, [quantities]);

  const quantityOf = (product: Product) => quantities[product.id] ?? 0;

  const setQuantity = (product: Product, quantity: number) => {
    setQuantities(current => ({ ...current, [product.id]: normalizeQuantity(product, quantity) }));
  };

  const addToCart = (product: Product, units: number) => {
    setQuantities(current => ({
      ...current,
      [product.id]: normalizeQuantity(product, (current[product.id] ?? 0) + units)
    }));
    setIsDrawerOpen(true);
  };

  const removeFromCart = (product: Product) => setQuantity(product, 0);

  const clearCart = () => setQuantities({});

  const items = PRODUCTS.map(product => ({ product, quantity: quantityOf(product) })).filter(
    item => item.quantity > 0
  );

  const tierTotals = TIERS.map(({ id, label }) => {
    const units = items
      .filter(item => item.product.priceTier === id)
      .reduce((sum, item) => sum + item.quantity, 0);
    return { id, label, units, price: tierPrice(id, units) };
  }).filter(tier => tier.units > 0);

  const totalUnits = tierTotals.reduce((sum, tier) => sum + tier.units, 0);

  const subtotal = tierTotals.reduce((sum, tier) => sum + tier.price, 0);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen(prev => !prev);

  const sendOrderViaWhatsApp = (
    formState: OrderFormState,
    whatsappNumber: string = '5521977907589'
  ) => {
    if (totalUnits < MIN_ORDER_UNITS) return;

    const itemsSummary = tierTotals
      .map(tier =>
        [
          `*${tier.label}* (${tier.units} un.) — ${formatPrice(tier.price)}`,
          ...items
            .filter(item => item.product.priceTier === tier.id)
            .map(item => `• ${item.quantity} un. de ${item.product.name}`)
        ].join('\n')
      )
      .join('\n\n');

    const deliveryText =
      formState.deliveryType === 'delivery'
        ? `🛵 *Entrega (Delivery)*\n*Endereço:* ${formState.address || 'A combinar'}${
            formState.neighborhood ? ` - ${formState.neighborhood}` : ''
          }`
        : `🏪 *Retirada no Balcão*`;

    const notesText = formState.notes
      ? `\n*Observações:* ${formState.notes}`
      : '';

    const message = `👋 *OLÁ, SALGADOS JACK! GOSTARIA DE FAZER UM PEDIDO:*
----------------------------------------
*Cliente:* ${formState.customerName || 'Cliente'}
${deliveryText}${notesText}

📦 *ITENS DO PEDIDO:*
${itemsSummary}

----------------------------------------
💰 *TOTAL: ${formatPrice(subtotal)}*

_Pedido gerado pelo site oficial Salgados Jack_`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        quantityOf,
        setQuantity,
        addToCart,
        removeFromCart,
        clearCart,
        totalUnits,
        tierTotals,
        subtotal,
        isDrawerOpen,
        openDrawer,
        closeDrawer,
        toggleDrawer,
        sendOrderViaWhatsApp
      }}
    >
      {children}
    </CartContext.Provider>
  );
};

export const useCart = () => {
  const context = useContext(CartContext);
  if (!context) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return context;
};
