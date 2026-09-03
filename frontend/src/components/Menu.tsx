import React, { useLayoutEffect, useRef, useState } from 'react';
import { Plus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { ProductCategory } from '../types';
import { useCart } from '../context/CartContext';
import styles from './Menu.module.css';

export const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('todos');
  const previousCategory = useRef<ProductCategory>(activeCategory);
  const productsGridRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();

  const filteredProducts = PRODUCTS.filter(product => {
    // Keep isSpecial items separate for the special banner or in 'especiais'
    if (product.isSpecial) return false;
    if (activeCategory === 'todos') return true;
    return product.category === activeCategory;
  });

  const specialPartyBox = PRODUCTS.find(p => p.id === 'caixa-festa-50');

  const formatPrice = (val: number) =>
    val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

  useLayoutEffect(() => {
    if (previousCategory.current === activeCategory) return;
    previousCategory.current = activeCategory;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const grid = productsGridRef.current;
    if (!grid) return;

    const cards = Array.from(grid.children);
    const animation = gsap.fromTo(
      cards,
      { y: 18, scale: 0.985, autoAlpha: 0 },
      {
        y: 0,
        scale: 1,
        autoAlpha: 1,
        duration: 0.5,
        stagger: 0.055,
        ease: 'power3.out',
        clearProps: 'transform,opacity,visibility',
        onComplete: () => ScrollTrigger.refresh()
      }
    );

    return () => {
      animation.kill();
    };
  }, [activeCategory]);

  return (
    <section id="cardapio" className={`section-pad ${styles.menuSection}`}>
      <div className="page-shell">
        {/* Header & Category Tabs */}
        <div className={styles.menuHeaderContainer} data-motion-section>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="section-tag">Cofre de Sabores</span>
            <h2 className="section-title">
              Escolha o seu <span className="text-gold">Favorito.</span>
            </h2>
          </div>

          <div className={styles.tabsList} role="tablist" aria-label="Categorias do cardápio" data-motion-list>
            {CATEGORIES.map(cat => (
              <button
                key={cat.id}
                role="tab"
                aria-selected={activeCategory === cat.id}
                className={`${styles.tabBtn} ${
                  activeCategory === cat.id ? styles.tabBtnActive : ''
                }`}
                onClick={() => setActiveCategory(cat.id as ProductCategory)}
                data-motion-item
              >
                {cat.label}
              </button>
            ))}
          </div>
        </div>

        {/* Regular Products Grid */}
        <div ref={productsGridRef} className={styles.productsGrid} data-motion-list>
          {filteredProducts.map(product => (
            <article key={product.id} className={styles.card} data-motion-item data-cursor-card>
              <div className={styles.cardImageWrapper}>
                <img
                  src={product.image}
                  alt={product.name}
                  className={styles.cardImage}
                  loading="lazy"
                />
                {product.badge && <span className={styles.cardBadge}>{product.badge}</span>}
              </div>

              <div className={styles.cardBody}>
                <span className={styles.categoryTag}>{product.categoryLabel}</span>
                <h3 className={styles.cardTitle}>{product.name}</h3>
                <p className={styles.cardDescription}>{product.description}</p>

                <div className={styles.cardFooter}>
                  <div className={styles.priceWrapper}>
                    <span className={styles.priceLabel}>Unidade</span>
                    <span className={styles.priceAmount}>{formatPrice(product.price)}</span>
                  </div>

                  <button
                    onClick={() => addToCart(product)}
                    className={styles.addBtn}
                    aria-label={`Adicionar ${product.name} à sacola`}
                    title="Adicionar à sacola"
                  >
                    <Plus size={22} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>

        {/* Special Banner (Caixa Festa 50 unidades) from Mockup 2 */}
        {specialPartyBox && (
          <div className={styles.specialBanner} data-motion-special data-cursor-card>
            <div className={styles.specialImageWrapper} data-motion-image data-special-image>
              <div className={styles.specialImageMotion} data-special-parallax>
                <img
                  src={specialPartyBox.image}
                  alt="Caixa Festa Salgados Jack com 50 unidades quentinhas e crocantes"
                  className={styles.specialImage}
                  loading="lazy"
                />
              </div>
            </div>

            <div className={styles.specialContent}>
              <span className={styles.specialTag} data-motion-part>Especiais &bull; Ideal para Comemorações</span>
              <h3 className={styles.specialTitle} data-motion-part>{specialPartyBox.name}</h3>
              <p className={styles.specialDesc} data-motion-part>{specialPartyBox.description}</p>

              <div className={styles.specialActionRow} data-motion-part>
                <span className={styles.specialPrice}>{formatPrice(specialPartyBox.price)}</span>

                <button
                  onClick={() => addToCart(specialPartyBox)}
                  className={`btn ${styles.specialAddBtn}`}
                  data-magnetic
                >
                  <span className={styles.specialAddInner} data-magnetic-inner>
                    <Plus size={18} strokeWidth={3} />
                    <span>Adicionar à Sacola</span>
                  </span>
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
