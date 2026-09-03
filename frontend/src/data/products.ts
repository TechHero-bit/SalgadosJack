import { Product } from '../types';

export const PRODUCTS: Product[] = [
  // Fritos
  {
    id: 'coxinha-frango',
    name: 'Coxinha de Frango',
    category: 'fritos',
    categoryLabel: 'Fritos',
    price: 3.5,
    description: 'Frango desfiado bem temperado, páprica defumada, cheiro verde e massa frita dourada.',
    image: '/assets/prod_coxinha_br.jpg',
    badge: 'Mais Pedido'
  },
  {
    id: 'kibe-artesanal',
    name: 'Kibe Artesanal',
    category: 'fritos',
    categoryLabel: 'Fritos',
    price: 3.5,
    description: 'Carne temperada de primeira, hortelã fresca e seleção exclusiva de especiarias.',
    image: '/assets/prod_kibe_new.jpg',
    badge: 'Artesanal'
  },
  {
    id: 'bolinha-queijo',
    name: 'Bolinha de Queijo',
    category: 'fritos',
    categoryLabel: 'Fritos',
    price: 3.0,
    description: 'Queijo mussarela derretido, orégano selecionado e casquinha super crocante.',
    image: '/assets/prod_bolinha_new.jpg',
    badge: 'Crocante'
  },

  // Assados
  {
    id: 'empada-frango',
    name: 'Empada de Frango',
    category: 'assados',
    categoryLabel: 'Assados',
    price: 4.5,
    description: 'Massa amanteigada que desmancha na boca com recheio cremoso e generoso.',
    image: '/assets/prod_empada_new.jpg',
    badge: 'Forno'
  },
  {
    id: 'enroladinho-salsicha',
    name: 'Enroladinho Dourado',
    category: 'assados',
    categoryLabel: 'Assados',
    price: 4.0,
    description: 'Massa macia aerada, salsicha selecionada e acabamento dourado no forno.',
    image: '/assets/prod_enroladinho_new.jpg',
    badge: 'Clássico'
  },

  // Doces & Sobremesas (Honrando o mascote Brigadeiro Jack)
  {
    id: 'brigadeiro-gourmet',
    name: 'Brigadeiro Gourmet Jack',
    category: 'doces',
    categoryLabel: 'Doces',
    price: 3.5,
    description: 'Cacau 50%, ponto aveludado e confeitos belgas crocantes. O mascote oficial!',
    image: '/assets/prod_brigadeiro_new.jpg',
    badge: 'Favorito Jack'
  },
  {
    id: 'beijinho-coco',
    name: 'Beijinho de Coco Fresco',
    category: 'doces',
    categoryLabel: 'Doces',
    price: 3.5,
    description: 'Leite condensado cremoso com flocos de coco ralado úmido e toque aromático.',
    image: '/assets/prod_beijinho_new.jpg',
    badge: 'Doce'
  },

  // Especiais & Combos de Festa
  {
    id: 'caixa-festa-50',
    name: 'Caixa Festa (50 unidades)',
    category: 'especiais',
    categoryLabel: 'Especiais',
    price: 65.0,
    description: '50 unidades variadas de salgados artesanais, fritos na hora e entregues quentinhos.',
    image: '/assets/prod_caixa_festa_new.jpg',
    badge: 'Campeão de Vendas',
    isSpecial: true,
    unit: 'caixa c/ 50'
  },
  {
    id: 'cento-festa-100',
    name: 'Cento Especial Jack (100 unidades)',
    category: 'especiais',
    categoryLabel: 'Especiais',
    price: 120.0,
    description: '100 unidades artesanais sob medida para aniversários, confraternizações e eventos.',
    image: '/assets/prod_caixa_festa_new.jpg',
    badge: 'Super Festa',
    isSpecial: true,
    unit: 'caixa c/ 100'
  }
];

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'fritos', label: 'Fritos' },
  { id: 'assados', label: 'Assados' },
  { id: 'doces', label: 'Doces Jack' },
  { id: 'especiais', label: 'Especiais de Festa' }
] as const;
