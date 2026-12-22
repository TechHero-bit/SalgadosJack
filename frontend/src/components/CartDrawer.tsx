import React, { useEffect, useRef, useState } from 'react';
import { X, Plus, Minus, Trash2, ShoppingBag, Bike, Store, MessageCircle } from 'lucide-react';
import { cartItemKey, cartItemTotal, useCart } from '../context/CartContext';
import { packPrice } from '../data/products';
import { OrderFormState } from '../types';
import { trapTab } from './trapTab';
import styles from './CartDrawer.module.css';

export const CartDrawer: React.FC = () => {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    closeDrawer,
    updateQuantity,
    removeFromCart,
    clearCart,
    sendOrderViaWhatsApp
  } = useCart();

  const drawerRef = useRef<HTMLElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  // sempre a versão atual, sem refazer o efeito de foco a cada mudança na sacola
  const closeDrawerRef = useRef(closeDrawer);
  closeDrawerRef.current = closeDrawer;

  const [formState, setFormState] = useState<OrderFormState>({
    customerName: '',
    deliveryType: 'delivery',
    address: '',
    neighborhood: '',
    notes: ''
  });

  const formatPrice = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  const handleSubmitOrder = (e: React.FormEvent) => {
    e.preventDefault();
    sendOrderViaWhatsApp(formState);
  };

  useEffect(() => {
    window.dispatchEvent(new CustomEvent('motion:scroll-lock', { detail: isDrawerOpen }));
    if (!isDrawerOpen) return;

    const previousFocus = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus({ preventScroll: true });

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeDrawerRef.current();
      else trapTab(event, drawerRef.current);
    };

    window.addEventListener('keydown', handleKey);
    return () => {
      window.removeEventListener('keydown', handleKey);
      window.dispatchEvent(new CustomEvent('motion:scroll-lock', { detail: false }));
      previousFocus?.focus?.({ preventScroll: true });
    };
  }, [isDrawerOpen]);

  return (
    <>
      {/* Backdrop overlay */}
      <div
        className={`${styles.overlay} ${isDrawerOpen ? styles.overlayOpen : ''}`}
        onClick={closeDrawer}
        aria-hidden="true"
      />

      {/* Drawer panel */}
      <aside
        ref={drawerRef}
        className={`${styles.drawer} ${isDrawerOpen ? styles.drawerOpen : ''}`}
        aria-label="Sacola de Pedidos"
        aria-hidden={!isDrawerOpen}
        inert={!isDrawerOpen} /* fechada, sai da ordem do Tab */
        aria-modal="true"
        role="dialog"
        data-lenis-prevent
      >
        {/* Drawer Header */}
        <div className={styles.drawerHeader}>
          <div className={styles.headerTitleWrap}>
            <ShoppingBag size={20} color="var(--accent-gold)" />
            <h2 className={styles.drawerTitle}>Sua Sacola Jack</h2>
            {totalItems > 0 && (
              <span className={styles.itemCountBadge}>
                {totalItems} {totalItems === 1 ? 'pacote' : 'pacotes'}
              </span>
            )}
          </div>

          <button
            ref={closeBtnRef}
            onClick={closeDrawer}
            className={styles.closeBtn}
            aria-label="Fechar sacola de compras"
          >
            <X size={22} />
          </button>
        </div>

        {/* Drawer Body */}
        <div className={styles.drawerBody}>
          {items.length === 0 ? (
            <div className={styles.emptyState}>
              <ShoppingBag size={48} className={styles.emptyIcon} />
              <p className={styles.emptyText}>
                Sua sacola está vazia. Que tal escolher uns salgadinhos quentinhos?
              </p>
              <a
                href="#cardapio"
                onClick={closeDrawer}
                className={`btn ${styles.exploreBtn}`}
              >
                Explorar Cardápio
              </a>
            </div>
          ) : (
            <>
              {/* Items List */}
              {items.map(item => {
                const key = cartItemKey(item);
                return (
                <div key={key} className={styles.cartItem}>
                  <img
                    src={item.product.image}
                    alt={item.product.name}
                    className={styles.itemThumb}
                  />

                  <div className={styles.itemInfo}>
                    <h4 className={styles.itemName}>{item.product.name}</h4>
                    <span className={styles.itemUnitPrice}>
                      Pacote de {item.packSize} un. · {formatPrice(packPrice(item.product, item.packSize))}
                    </span>
                  </div>

                  <div className={styles.quantityControls}>
                    <button
                      onClick={() => updateQuantity(key, item.quantity - 1)}
                      className={styles.qtyBtn}
                      aria-label={`Diminuir pacotes de ${item.product.name}`}
                    >
                      <Minus size={14} />
                    </button>
                    <span key={`${key}-${item.quantity}`} className={styles.qtyNumber}>
                      {item.quantity}
                    </span>
                    <button
                      onClick={() => updateQuantity(key, item.quantity + 1)}
                      className={styles.qtyBtn}
                      aria-label={`Aumentar pacotes de ${item.product.name}`}
                    >
                      <Plus size={14} />
                    </button>
                  </div>

                  <span className={styles.itemTotal}>
                    {formatPrice(cartItemTotal(item))}
                  </span>

                  <button
                    onClick={() => removeFromCart(key)}
                    className={styles.deleteBtn}
                    aria-label={`Remover ${item.product.name}, pacote de ${item.packSize}`}
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
                );
              })}

              {/* Order Details Form */}
              <form id="orderForm" onSubmit={handleSubmitOrder} className={styles.orderForm}>
                <span className={styles.formSectionTitle}>Dados do Pedido</span>

                <div className={styles.typeToggleGroup}>
                  <button
                    type="button"
                    className={`${styles.typeBtn} ${
                      formState.deliveryType === 'delivery' ? styles.typeBtnActive : ''
                    }`}
                    onClick={() => setFormState(s => ({ ...s, deliveryType: 'delivery' }))}
                  >
                    <Bike size={16} />
                    <span>Entrega</span>
                  </button>

                  <button
                    type="button"
                    className={`${styles.typeBtn} ${
                      formState.deliveryType === 'pickup' ? styles.typeBtnActive : ''
                    }`}
                    onClick={() => setFormState(s => ({ ...s, deliveryType: 'pickup' }))}
                  >
                    <Store size={16} />
                    <span>Retirada</span>
                  </button>
                </div>

                <input
                  type="text"
                  placeholder="Seu nome completo"
                  value={formState.customerName}
                  onChange={e => setFormState(s => ({ ...s, customerName: e.target.value }))}
                  className={styles.inputField}
                  required
                />

                {formState.deliveryType === 'delivery' && (
                  <div className={styles.deliveryFields}>
                    <input
                      type="text"
                      placeholder="Endereço (rua, número, apto)"
                      value={formState.address}
                      onChange={e => setFormState(s => ({ ...s, address: e.target.value }))}
                      className={styles.inputField}
                      required
                    />

                    <input
                      type="text"
                      placeholder="Bairro / Cidade"
                      value={formState.neighborhood}
                      onChange={e => setFormState(s => ({ ...s, neighborhood: e.target.value }))}
                      className={styles.inputField}
                    />
                  </div>
                )}

                <textarea
                  placeholder="Observações (ex.: data e horário da festa, troco para R$ 100)"
                  value={formState.notes}
                  onChange={e => setFormState(s => ({ ...s, notes: e.target.value }))}
                  className={`${styles.inputField} ${styles.textareaField}`}
                />
              </form>
            </>
          )}
        </div>

        {/* Drawer Footer */}
        {items.length > 0 && (
          <div className={styles.drawerFooter}>
            <div className={styles.subtotalRow}>
              <span className={styles.subtotalLabel}>Subtotal</span>
              <span className={styles.subtotalAmount}>{formatPrice(subtotal)}</span>
            </div>

            <button
              type="submit"
              form="orderForm"
              className={`btn ${styles.checkoutBtn}`}
            >
              <MessageCircle size={20} />
              <span>Pedir pelo WhatsApp</span>
            </button>

            <button
              type="button"
              onClick={clearCart}
              className={styles.clearCartBtn}
            >
              Esvaziar Sacola
            </button>
          </div>
        )}
      </aside>
    </>
  );
};
