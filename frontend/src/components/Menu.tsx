import React, { useLayoutEffect, useRef, useState } from 'react';
import { Play, Plus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, CATEGORIES } from '../data/products';
import { PACK_PRICES, PACK_SIZES, TIERS, formatPrice, tierPrice } from '../data/pricing';
import { Product, ProductCategory } from '../types';
import { useCart } from '../context/CartContext';
import { ProductReels } from './ProductReels';
import { QuantityStepper } from './QuantityStepper';
import styles from './Menu.module.css';

export const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('todos');
  const previousCategory = useRef<ProductCategory>(activeCategory);
  const groupsRef = useRef<HTMLDivElement>(null);
  const { addToCart, quantityOf, tierTotals } = useCart();
  const [reelsProduct, setReelsProduct] = useState<Product | null>(null);

  const filteredProducts = PRODUCTS.filter(product => {
    // isSpecial items are shown only in the highlight banner below the grid
    if (product.isSpecial) return false;
    if (activeCategory === 'todos') return true;
    return product.category === activeCategory;
  });

  const specialPartyBox = PRODUCTS.find(p => p.isSpecial);
  const specialUnits = specialPartyBox?.soldBy ?? PACK_SIZES[0];

  useLayoutEffect(() => {
    if (previousCategory.current === activeCategory) return;
    previousCategory.current = activeCategory;

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const cards = groupsRef.current?.querySelectorAll('article');
    if (!cards?.length) return;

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
            <p className={styles.menuHint} data-motion-copy>
              Escolha a quantidade de cada sabor. O preço vale pelo total da categoria, então pode
              misturar à vontade.
            </p>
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

        {/* Produtos por categoria de preço: a quantidade soma dentro de cada uma */}
        <div ref={groupsRef}>
          {TIERS.map(tier => {
            const products = filteredProducts.filter(p => p.priceTier === tier.id);
            if (products.length === 0) return null;
            const chosen = tierTotals.find(total => total.id === tier.id);
            return (
              <section key={tier.id} className={styles.tierGroup} aria-labelledby={`tier-${tier.id}`}>
                <div className={styles.tierHeader}>
                  <h3 id={`tier-${tier.id}`} className={styles.tierTitle}>
                    {tier.label}
                    {tier.note && <small className={styles.tierNote}>{tier.note}</small>}
                  </h3>
                  {chosen && (
                    <span className={styles.tierChosen}>
                      {chosen.units} un. · {formatPrice(chosen.price)}
                    </span>
                  )}
                </div>

                <ul className={styles.packList} aria-label={`Preços de ${tier.label} por quantidade`}>
                  {PACK_SIZES.map((size, index) => (
                    <li key={size} className={styles.pack}>
                      <span className={styles.packSize}>{size} un.</span>
                      <span className={styles.packPrice}>{formatPrice(PACK_PRICES[tier.id][index])}</span>
                    </li>
                  ))}
                </ul>

                <div className={styles.productsGrid} data-motion-list>
                  {products.map(product => (
                    <article
                      key={product.id}
                      className={`${styles.card} ${quantityOf(product) > 0 ? styles.cardChosen : ''}`}
                      data-motion-item
                      data-cursor-card
                    >
                      <button
                        type="button"
                        className={styles.cardImageWrapper}
                        onClick={() => setReelsProduct(product)}
                        aria-label={`Ver ${product.name} em vídeo`}
                      >
                        <img
                          src={product.image}
                          alt={product.name}
                          className={styles.cardImage}
                          loading="lazy"
                        />
                        {product.badge && <span className={styles.cardBadge}>{product.badge}</span>}
                        <span className={styles.reelsBadge} aria-hidden>
                          <Play size={12} fill="currentColor" />
                          Reels
                        </span>
                      </button>

                      <div className={styles.cardBody}>
                        <span className={styles.categoryTag}>{product.categoryLabel}</span>
                        <h4 className={styles.cardTitle}>{product.name}</h4>
                        <p className={styles.cardDescription}>{product.description}</p>

                        <div className={styles.cardFooter}>
                          <div className={styles.priceWrapper}>
                            <span className={styles.priceAmount}>
                              {formatPrice(tierPrice(product.priceTier, PACK_SIZES[0]))}
                            </span>
                            <span className={styles.priceUnit}>{PACK_SIZES[0]} unidades</span>
                          </div>
                          <QuantityStepper product={product} />
                        </div>
                      </div>
                    </article>
                  ))}
                </div>
              </section>
            );
          })}
        </div>

        {/* Special Banner (cento misto) */}
        {specialPartyBox && (
          <div className={styles.specialBanner} data-motion-special data-cursor-card>
            <div
              className={`${styles.specialImageWrapper} ${styles.specialImageClickable}`}
              data-motion-image
              data-special-image
              role="button"
              tabIndex={0}
              aria-label={`Ver ${specialPartyBox.name} em vídeo`}
              onClick={() => setReelsProduct(specialPartyBox)}
              onKeyDown={event => {
                if (event.key === 'Enter' || event.key === ' ') {
                  event.preventDefault();
                  setReelsProduct(specialPartyBox);
                }
              }}
            >
              <div className={styles.specialImageMotion} data-special-parallax>
                <img
                  src={specialPartyBox.image}
                  alt="Caixa da Salgados Jack com salgados clássicos sortidos"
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
                <div className={styles.priceWrapper}>
                  <span className={styles.specialPrice}>
                    {formatPrice(tierPrice(specialPartyBox.priceTier, specialUnits))}
                  </span>
                  <span className={styles.priceUnit}>{specialUnits} unidades</span>
                </div>

                <button
                  onClick={() => addToCart(specialPartyBox, specialUnits)}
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

      {reelsProduct && (
        <ProductReels
          product={reelsProduct}
          onClose={() => setReelsProduct(null)}
        />
      )}
    </section>
  );
};
