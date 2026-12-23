import React, { useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { Product } from '../types';
import { useCart } from '../context/CartContext';
import styles from './QuantityStepper.module.css';

/** Quanto os botões somam ou tiram; digitando, dá para pôr qualquer quantidade. */
const DEFAULT_STEP = 5;

interface QuantityStepperProps {
  product: Product;
  className?: string;
}

/** Quantas unidades do sabor vão no pedido. Escreve direto na sacola. */
export const QuantityStepper: React.FC<QuantityStepperProps> = ({ product, className }) => {
  const { quantityOf, setQuantity } = useCart();
  const quantity = quantityOf(product);
  const step = product.soldBy ?? DEFAULT_STEP;
  // Texto enquanto a pessoa digita: deixa apagar o campo sem tirar o item da sacola.
  const [draft, setDraft] = useState<string | null>(null);

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const text = event.target.value.trim();
    // Recusa em vez de limpar: "25,0" colado não pode virar 250.
    if (!/^\d{0,4}$/.test(text)) return;
    setDraft(text);
    // O zero vale na hora, para o resto da tela já saber que o sabor saiu do pedido.
    if (text !== '' && (!product.soldBy || Number(text) === 0)) setQuantity(product, Number(text));
  };

  const commitDraft = () => {
    if (draft) setQuantity(product, Number(draft)); // vazio: volta à quantidade anterior
    setDraft(null);
  };

  return (
    <div
      className={`${styles.stepper} ${className ?? ''}`}
      role="group"
      aria-label={`Quantidade de ${product.name}`}
    >
      <button
        type="button"
        className={styles.btn}
        onClick={() => setQuantity(product, quantity - step)}
        aria-label={`Tirar ${step} de ${product.name}`}
      >
        <Minus size={16} strokeWidth={2.5} />
      </button>
      <input
        type="text"
        inputMode="numeric"
        className={styles.input}
        value={draft ?? quantity}
        onChange={handleChange}
        onFocus={event => event.target.select()}
        onBlur={commitDraft}
        onKeyDown={event => {
          if (event.key === 'Enter') commitDraft();
        }}
        aria-label={`Unidades de ${product.name}`}
      />
      <button
        type="button"
        className={styles.btn}
        onClick={() => setQuantity(product, quantity + step)}
        aria-label={`Pôr mais ${step} de ${product.name}`}
      >
        <Plus size={16} strokeWidth={2.5} />
      </button>
    </div>
  );
};
