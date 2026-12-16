import React, { useLayoutEffect, useRef, useState } from 'react';
import { Play, Plus } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { PRODUCTS, CATEGORIES, packPrice, packSizesOf } from '../data/products';
import { PackSize, Product, ProductCategory } from '../types';
import { useCart } from '../context/CartContext';
import { ProductReels } from './ProductReels';
import { PackPicker } from './PackPicker';
import styles from './Menu.module.css';

export const Menu: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState<ProductCategory>('todos');
  const previousCategory = useRef<ProductCategory>(activeCategory);
  const productsGridRef = useRef<HTMLDivElement>(null);
  const { addToCart } = useCart();
  const [reelsProduct, setReelsProduct] = useState<Product | null>(null);
  // Pacote escolhido em cada card; começa no menor que o produto oferece.
  const [chosenPacks, setChosenPacks] = useState<Record<string, PackSize>>({});
  const packOf = (product: Product) => chosenPacks[product.id] ?? packSizesOf(product)[0];
  const choosePack = (product: Product, size: PackSize) =>
    setChosenPacks(current => ({ ...current, [product.id]: size }));

  const filteredProducts = PRODUCTS.filter(product => {
    // isSpecial items are shown only in the highlight banner below the grid
    if (product.isSpecial) return false;
    if (activeCategory === 'todos') return true;
    return product.category === activeCategory;
  });

  const specialPartyBox = PRODUCTS.find(p => p.isSpecial);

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
          {filteredProducts.map(product => {
            const pack = packOf(product);
            return (
            <article key={product.id} className={styles.card} data-motion-item data-cursor-card>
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
                <h3 className={styles.cardTitle}>{product.name}</h3>
                <p className={styles.cardDescription}>{product.description}</p>

                <PackPicker
                  sizes={packSizesOf(product)}
                  value={pack}
                  onChange={size => choosePack(product, size)}
                  productName={product.name}
                  className={styles.packPicker}
                />

                <div className={styles.cardFooter}>
                  <div className={styles.priceWrapper}>
                    <span className={styles.priceAmount}>{formatPrice(packPrice(product, pack))}</span>
                    <span className={styles.priceUnit}>{pack} unidades</span>
                  </div>

                  <button
                    onClick={() => addToCart(product, pack)}
                    className={styles.addBtn}
                    aria-label={`Adicionar ${product.name}, pacote de ${pack} unidades, à sacola`}
                    title="Adicionar à sacola"
                  >
                    <Plus size={22} strokeWidth={2.5} />
                  </button>
                </div>
              </div>
            </article>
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

              {packSizesOf(specialPartyBox).length > 1 && (
                <PackPicker
                  sizes={packSizesOf(specialPartyBox)}
                  value={packOf(specialPartyBox)}
                  onChange={size => choosePack(specialPartyBox, size)}
                  productName={specialPartyBox.name}
                  className={styles.specialPackPicker}
                />
              )}

              <div className={styles.specialActionRow} data-motion-part>
                <div className={styles.priceWrapper}>
                  <span className={styles.specialPrice}>
                    {formatPrice(packPrice(specialPartyBox, packOf(specialPartyBox)))}
                  </span>
                  <span className={styles.priceUnit}>{packOf(specialPartyBox)} unidades</span>
                </div>

                <button
                  onClick={() => addToCart(specialPartyBox, packOf(specialPartyBox))}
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
          initialPack={packOf(reelsProduct)}
          onClose={() => setReelsProduct(null)}
        />
      )}
    </section>
  );
};
