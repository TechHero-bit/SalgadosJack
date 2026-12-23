import React from 'react';
import { ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { MIN_ORDER_UNITS, formatPrice } from '../data/pricing';
import styles from './OrderBar.module.css';

/** Total do pedido sempre à vista enquanto a pessoa escolhe os sabores. */
export const OrderBar: React.FC = () => {
  const { totalUnits, subtotal, openDrawer } = useCart();
  if (totalUnits === 0) return null;

  const missing = MIN_ORDER_UNITS - totalUnits;

  return (
    <div className={styles.bar}>
      <div className={`page-shell ${styles.inner}`}>
        <div className={styles.summary}>
          <strong className={styles.total}>{formatPrice(subtotal)}</strong>
          <span className={styles.units}>
            {totalUnits} un.
            {missing > 0 && ` · faltam ${missing} para o mínimo`}
          </span>
        </div>
        <button type="button" className={`btn ${styles.openBtn}`} onClick={openDrawer}>
          <ShoppingBag size={18} strokeWidth={2.4} />
          Ver pedido
        </button>
      </div>
    </div>
  );
};
