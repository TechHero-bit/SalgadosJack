import { Product } from '../types';

// Cardápio oficial ("Tabela de valores" do cliente — valor do cento):
// Clássicos — R$ 60,00 o cento | Especiais (mini pastéis e churros) — R$ 70,00 o cento
// Cada produto tem o próprio vídeo vertical em /assets/reels/<id>.mp4
// (gerado por frontend/media/reels-src/render_reels.py).
const PRECO_CLASSICO = 60.0;
const PRECO_ESPECIAL = 70.0;
const UNIDADE = 'cento';

export const PRODUCTS: Product[] = [
  // Clássicos
  {
    id: 'coxinha-frango',
    name: 'Coxinha de Frango',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'A clássica de festa: recheio de frango desfiado e casquinha dourada e sequinha.',
    image: '/assets/produtos/coxinha-frango.jpg',
    video: '/assets/reels/coxinha-frango.mp4',
    unit: UNIDADE
  },
  {
    id: 'coxinha-queijo-alho',
    name: 'Coxinha de Queijo e Alho',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Recheio cremoso de queijo com toque de alho, frita na hora.',
    image: '/assets/produtos/coxinha-queijo-alho.jpg',
    video: '/assets/reels/coxinha-queijo-alho.mp4',
    unit: UNIDADE
  },
  {
    id: 'bolinha-queijo',
    name: 'Bolinha de Queijo',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Crocante por fora e com queijo que estica por dentro.',
    image: '/assets/produtos/bolinha-queijo.jpg',
    video: '/assets/reels/bolinha-queijo.mp4',
    unit: UNIDADE
  },
  {
    id: 'croquete-calabresa',
    name: 'Croquete de Calabresa',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Calabresa bem temperada envolvida em massa empanada e dourada.',
    image: '/assets/produtos/croquete-calabresa.jpg',
    video: '/assets/reels/croquete-calabresa.mp4',
    unit: UNIDADE
  },
  {
    id: 'croquete-milho-queijo',
    name: 'Croquete de Milho com Queijo',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Creme de milho verde com queijo derretido em casquinha empanada e crocante.',
    image: '/assets/produtos/croquete-milho-queijo.jpg',
    video: '/assets/reels/croquete-milho-queijo.mp4',
    unit: UNIDADE
  },
  {
    id: 'enroladinho-salsicha',
    name: 'Enroladinho de Salsicha',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Salsicha envolvida em massa macia, empanada e frita até dourar.',
    image: '/assets/produtos/enroladinho-salsicha.jpg',
    video: '/assets/reels/enroladinho-salsicha.mp4',
    unit: UNIDADE
  },
  {
    id: 'kibe',
    name: 'Kibe',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Kibe frito de carne temperada, crocante por fora e suculento por dentro.',
    image: '/assets/produtos/kibe.jpg',
    video: '/assets/reels/kibe.mp4',
    unit: UNIDADE
  },
  {
    id: 'travesseiro-pizza',
    name: 'Travesseiro de Pizza',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description: 'Massa empanada em formato de travesseiro com recheio sabor pizza.',
    image: '/assets/produtos/travesseiro-pizza.jpg',
    video: '/assets/reels/travesseiro-pizza.mp4',
    unit: UNIDADE
  },

  // Especiais — Mini pastéis
  {
    id: 'mini-pastel-carne',
    name: 'Mini Pastel de Carne',
    category: 'pasteis',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Massa fininha e crocante recheada com carne moída temperada.',
    image: '/assets/produtos/pastel-carne.jpg',
    video: '/assets/reels/mini-pastel-carne.mp4',
    unit: UNIDADE
  },
  {
    id: 'mini-pastel-frango',
    name: 'Mini Pastel de Frango',
    category: 'pasteis',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Massa fininha e crocante recheada com frango desfiado e temperado.',
    image: '/assets/produtos/pastel-frango.jpg',
    video: '/assets/reels/mini-pastel-frango.mp4',
    unit: UNIDADE
  },
  {
    id: 'mini-pastel-queijo',
    name: 'Mini Pastel de Queijo',
    category: 'pasteis',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Massa crocante com queijo derretido que puxa na mordida.',
    image: '/assets/produtos/pastel-queijo.jpg',
    video: '/assets/reels/mini-pastel-queijo.mp4',
    unit: UNIDADE
  },
  {
    id: 'mini-pastel-queijo-alho',
    name: 'Mini Pastel de Queijo com Alho',
    category: 'pasteis',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Queijo derretido com toque de alho em massa sequinha e dourada.',
    image: '/assets/produtos/pastel-queijo-alho.jpg',
    video: '/assets/reels/mini-pastel-queijo-alho.mp4',
    unit: UNIDADE
  },
  {
    id: 'mini-pastel-pizza',
    name: 'Mini Pastel de Pizza',
    category: 'pasteis',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Presunto e queijo derretido no recheio, com sabor de pizza.',
    image: '/assets/produtos/pastel-pizza.jpg',
    video: '/assets/reels/mini-pastel-pizza.mp4',
    unit: UNIDADE
  },
  {
    id: 'mini-pastel-doce-de-leite',
    name: 'Mini Pastel de Doce de Leite',
    category: 'pasteis',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Massa crocante passada no açúcar e canela, recheada com doce de leite cremoso.',
    image: '/assets/produtos/pastel-doce-de-leite.jpg',
    video: '/assets/reels/mini-pastel-doce-de-leite.mp4',
    badge: 'Doce',
    unit: UNIDADE
  },

  // Especiais — Churros
  {
    id: 'churros-chocolate',
    name: 'Mini Churros de Chocolate',
    category: 'churros',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Mini churros passados no açúcar e canela, recheados com chocolate.',
    image: '/assets/produtos/churros-chocolate.jpg',
    video: '/assets/reels/churros-chocolate.mp4',
    badge: 'Doce',
    unit: UNIDADE
  },
  {
    id: 'churros-doce-de-leite',
    name: 'Mini Churros de Doce de Leite',
    category: 'churros',
    categoryLabel: 'Especiais',
    price: PRECO_ESPECIAL,
    description: 'Mini churros passados no açúcar e canela, recheados com doce de leite.',
    image: '/assets/produtos/churros-doce-de-leite.jpg',
    video: '/assets/reels/churros-doce-de-leite.mp4',
    badge: 'Doce',
    unit: UNIDADE
  },

  // Destaque: cento misto (banner especial)
  {
    id: 'cento-misto-classico',
    name: 'Cento Misto de Clássicos',
    category: 'classicos',
    categoryLabel: 'Clássicos',
    price: PRECO_CLASSICO,
    description:
      '100 salgados clássicos sortidos — coxinha, kibe, bolinha de queijo, croquete, enroladinho e travesseiro de pizza. Fritos na hora e entregues na caixa Jack.',
    image: '/assets/produtos/cento-misto.jpg',
    video: '/assets/reels/cento-misto-classico.mp4',
    isSpecial: true,
    unit: UNIDADE
  }
];

export const CATEGORIES = [
  { id: 'todos', label: 'Todos' },
  { id: 'classicos', label: 'Clássicos' },
  { id: 'pasteis', label: 'Mini Pastéis' },
  { id: 'churros', label: 'Churros' }
] as const;
