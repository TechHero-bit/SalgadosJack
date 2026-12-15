import React, { createContext, useContext, useState, useEffect } from 'react';
import { Product, CartItem, OrderFormState } from '../types';

interface CartContextType {
  items: CartItem[];
  addToCart: (product: Product, quantity?: number) => void;
  removeFromCart: (productId: string) => void;
  updateQuantity: (productId: string, quantity: number) => void;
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

const CART_STORAGE_KEY = 'salgados_jack_cart_v1';

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY);
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [isDrawerOpen, setIsDrawerOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage errors
    }
  }, [items]);

  const addToCart = (product: Product, quantity: number = 1) => {
    setItems(current => {
      const existing = current.find(item => item.product.id === product.id);
      if (existing) {
        return current.map(item =>
          item.product.id === product.id
            ? { ...item, quantity: item.quantity + quantity }
            : item
        );
      }
      return [...current, { product, quantity }];
    });
    // Give tactile feedback by opening drawer or showing toast
    setIsDrawerOpen(true);
  };

  const removeFromCart = (productId: string) => {
    setItems(current => current.filter(item => item.product.id !== productId));
  };

  const updateQuantity = (productId: string, quantity: number) => {
    if (quantity <= 0) {
      removeFromCart(productId);
      return;
    }
    setItems(current =>
      current.map(item =>
        item.product.id === productId ? { ...item, quantity } : item
      )
    );
  };

  const clearCart = () => {
    setItems([]);
  };

  const totalItems = items.reduce((sum, item) => sum + item.quantity, 0);

  const subtotal = items.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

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
          `• ${
            item.product.unit
              ? `${item.quantity} ${item.product.unit}${item.quantity > 1 ? 's' : ''} de`
              : `${item.quantity}x`
          } *${item.product.name}* — ${formattedCurrency(
            item.product.price * item.quantity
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
