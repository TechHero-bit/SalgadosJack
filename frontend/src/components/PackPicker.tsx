import React, { useId } from 'react';
import { PackSize } from '../types';
import styles from './PackPicker.module.css';

interface PackPickerProps {
  sizes: readonly PackSize[];
  value: PackSize;
  onChange: (size: PackSize) => void;
  /** Nome do produto, para o leitor de tela dizer de qual produto é o pacote. */
  productName: string;
  className?: string;
}

/** Escolha do pacote (25, 50 ou 100 unidades) como grupo de opções. */
export const PackPicker: React.FC<PackPickerProps> = ({
  sizes,
  value,
  onChange,
  productName,
  className
}) => {
  const name = useId();

  return (
    <fieldset className={`${styles.picker} ${className ?? ''}`}>
      <legend className={styles.legend}>Pacote de {productName}</legend>
      {sizes.map(size => (
        <label
          key={size}
          className={`${styles.option} ${size === value ? styles.optionActive : ''}`}
        >
          <input
            type="radio"
            name={name}
            value={size}
            checked={size === value}
            onChange={() => onChange(size)}
            className={styles.input}
          />
          <span className={styles.amount}>{size}</span>
          <span className={styles.suffix}>un.</span>
        </label>
      ))}
    </fieldset>
  );
};
