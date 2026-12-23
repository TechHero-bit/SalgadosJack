import { PriceTier } from '../types';

// Tabela de pacotes do cliente. O preço vale pelo total da categoria, com sabores misturados.
export const PACK_SIZES = [25, 50, 70, 100, 200, 300, 500, 1000] as const;

export const PACK_PRICES: Record<PriceTier, readonly number[]> = {
  classico: [23, 40, 60, 74, 148, 222, 370, 703],
  especial: [28, 45, 70, 84, 168, 252, 420, 772]
};

export const TIERS: readonly { id: PriceTier; label: string; note?: string }[] = [
  { id: 'classico', label: 'Clássicos' },
  { id: 'especial', label: 'Especiais', note: 'Mini pastéis e mini churros' }
];

/** Compra mínima, somando todas as categorias. */
export const MIN_ORDER_UNITS = 25;

/**
 * Preço de `units` salgados da mesma categoria: proporcional ao maior pacote já atingido,
 * sem passar do preço do pacote seguinte.
 */
export const tierPrice = (tier: PriceTier, units: number): number => {
  if (units <= 0) return 0;
  const prices = PACK_PRICES[tier];
  const reached = PACK_SIZES.filter(size => size <= units).length;
  const base = Math.max(reached, 1) - 1;
  const proportional = (units * prices[base]) / PACK_SIZES[base];
  const next = reached > 0 ? prices[reached] : undefined;
  return Math.round(Math.min(proportional, next ?? Infinity) * 100) / 100;
};

export const formatPrice = (value: number) =>
  value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
