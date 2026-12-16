import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, OrderFormState, PackSize } from '../types';
import { PRODUCTS, isPackSize, packPrice, packSizesOf } from '../data/products';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, packSize: PackSize, quantity?: number) => void;
  removeFromCart: (itemKey: string) => void;
  updateQuantity: (itemKey: string, quantity: number) => void;
  clearCart: () => void;
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  openDrawer: () => void;
  closeDrawer: () => void;
  toggleDrawer: () => void;
  sendOrderViaWhatsApp: (formState: OrderFormState, whatsappNumber?: string) => void;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

// v2: itens com pacote (25/50/100). Sacolas antigas (v1) são descartadas.
const CART_STORAGE_KEY = 'salgados_jack_cart_v2';

/** Um item da sacola é o produto num tamanho de pacote. */
export const cartItemKey = (item: Pick<CartItem, 'product' | 'packSize'>) =>
  `${item.product.id}:${item.packSize}`;

export const cartItemTotal = (item: CartItem) =>
  packPrice(item.product, item.packSize) * item.quantity;

// Relê a sacola salva usando o cardápio atual, para que preços antigos não voltem.
const loadSavedItems = (): CartItem[] => {
  try {
    const saved = JSON.parse(localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    if (!Array.isArray(saved)) return [];
    return saved.flatMap((entry): CartItem[] => {
      const product = PRODUCTS.find(p => p.id === entry?.product?.id);
      const quantity = Number(entry?.quantity);
      if (
        !product ||
        !isPackSize(entry.packSize) ||
        !packSizesOf(product).includes(entry.packSize) ||
        !Number.isInteger(quantity) ||
        quantity < 1
      ) {
        return [];
      }
      return [{ product, packSize: entry.packSize, quantity }];
    });
  } catch {
    return [];
  }
};

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(loadSavedItems);

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addToCart = (product: Product, packSize: PackSize, quantity: number = 1) => {
    const key = cartItemKey({ product, packSize });
    setItems(current => {
      const existing = current.find(item => cartItemKey(item) === key);
      if (existing) {
        return current.map(item =>
          cartItemKey(item) === key ? { ...item, quantity: item.quantity + quantity } : item
        );
      }
      return [...current, { product, packSize, quantity }];
    });
    // Give tactile feedback by opening drawer or showing toast
    setIsDrawerOpen(true);
  };

  const removeFromCart = (itemKey: string) => {
    setItems(current => current.filter(item => cartItemKey(item) !== itemKey));
  };

  const updateQuantity = (itemKey: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(itemKey);
      return;
    }
    setItems(current =>
      current.map(item => (cartItemKey(item) === itemKey ? { ...item, quantity } : item))
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce((sum, item) => sum + cartItemTotal(item), 0);

  const openDrawer = () => setIsDrawerOpen(true);
  const closeDrawer = () => setIsDrawerOpen(false);
  const toggleDrawer = () => setIsDrawerOpen(prev => !prev);

  const sendOrderViaWhatsApp = (
    formState: OrderFormState,
    whatsappNumber: string = '5521977907589'
  ) => {
    if (items.length === 0) return;

    const formattedCurrency = (val: number) =>
      val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

    const itemsSummary = items
      .map(
        item =>
          `• ${item.quantity}x *${item.product.name}* (pacote de ${item.packSize} un.) — ${formattedCurrency(
            cartItemTotal(item)
          )}`
      )
      .join('\n');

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
💰 *TOTAL: ${formattedCurrency(subtotal)}*

_Pedido gerado pelo site oficial Salgados Jack_`;

    const encodedMessage = encodeURIComponent(message);
    const whatsappUrl = `https://wa.me/${whatsappNumber}?text=${encodedMessage}`;
    window.open(whatsappUrl, '_blank', 'noopener,noreferrer');
  };

  return (
    <CartContext.Provider
      value={{
        items,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        totalItems,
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
