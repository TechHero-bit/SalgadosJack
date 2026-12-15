import React, { useEffect, useState } from 'react';
import { ArrowDownRight, MessageCircle, Flame, Sparkles, Clock } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import styles from './Hero.module.css';

// Foto de abertura e, em seguida, a foto de cada produto do cardápio (o cento misto
// fica de fora: é a foto da caixa, em outro estilo). Troca a cada 10 s.
const HERO_SLIDES = [
  {
    src: '/assets/produtos/hero-pastel-queijo.jpg',
    alt: 'Mini pastel de queijo da Salgados Jack aberto, com queijo derretido e fumegante'
  },
  ...PRODUCTS.filter(p => p.id !== 'cento-misto-classico').map(p => ({
    src: p.image,
    alt: `${p.name} da Salgados Jack`
  }))
];
const SLIDE_MS = 10_000;

export const Hero: React.FC = () => {
  const [slide, setSlide] = useState(0);
  // fotos já montadas: só a atual e a próxima, para não baixar as 17 de uma vez
  const [mounted, setMounted] = useState(2);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    // quem pede menos movimento vê só a foto de abertura
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const timer = window.setInterval(() => {
      if (document.visibilityState !== 'visible') return;
      setSlide(current => (current + 1) % HERO_SLIDES.length);
    }, SLIDE_MS);
    return () => window.clearInterval(timer);
  }, [paused]);

  useEffect(() => {
    setMounted(m => Math.max(m, slide + 2));
  }, [slide]);

  return (
    <section id="hero" className={styles.heroSection}>
      <div className={`page-shell ${styles.heroGrid}`}>
        {/* Left Column: Visual Gourmet Showcase */}
        <div className={styles.visualCol} data-hero-visual>
          <div className={styles.orbitRing} data-hero-orbit aria-hidden="true" />
          <div className={styles.imageAura} data-hero-aura aria-hidden="true" />
          <div
            className={styles.heroImageContainer}
            data-hero-depth
            onMouseEnter={() => setPaused(true)}
            onMouseLeave={() => setPaused(false)}
          >
            <div className={styles.heroImage} data-hero-image>
              {HERO_SLIDES.slice(0, mounted).map((item, i) => (
                <img
                  key={item.src}
                  src={item.src}
                  alt={i === slide ? item.alt : ''}
                  aria-hidden={i !== slide}
                  className={`${styles.heroSlide} ${i === slide ? styles.heroSlideActive : ''}`}
                  decoding="async"
                />
              ))}
            </div>
            <div className={styles.imageSheen} aria-hidden="true" />
            <div className={styles.steamingBadge} data-hero-badge>
              <span className={styles.steamingDot} />
              <span>Frito na Hora &bull; Quentinho</span>
            </div>
          </div>
        </div>

        {/* Right Column: Editorial Copy */}
        <div className={styles.contentCol}>
          <span className={styles.eyebrow} data-hero-eyebrow>O Padrão Dourado</span>

          <h1 className={styles.mainTitle}>
            <span className={styles.titleLineWhite} data-hero-title>A Arquitetura</span>
            <span className={styles.titleLineGold} data-hero-title>do Sabor.</span>
          </h1>

          <p className={styles.description} data-hero-description>
            Coxinhas, kibes, bolinhas de queijo e mini pastéis fritos na hora para a sua festa.
            Escolha os sabores no cardápio e faça o pedido pelo WhatsApp.
          </p>

          <div className={styles.ctaGroup}>
            <a href="#cardapio" className={`btn ${styles.primaryCta}`} data-hero-cta data-magnetic>
              <span className={styles.ctaInner} data-magnetic-inner>
                <span>Ver Cardápio</span>
                <ArrowDownRight size={20} strokeWidth={2.4} />
              </span>
            </a>

            <a
              href="https://wa.me/5521977907589?text=Ol%C3%A1!%20Gostaria%20de%20consultar%20o%20card%C3%A1pio%20da%20Salgados%20Jack"
              target="_blank"
              rel="noopener noreferrer"
              className={`btn ${styles.whatsappCta}`}
              data-hero-cta
            >
              <MessageCircle size={18} />
              <span>WhatsApp</span>
            </a>
          </div>

          <div className={styles.metricsBar}>
            <div className={styles.metricItem} data-hero-metric>
              <span className={styles.metricValue}>
                <Flame size={16} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                100% Frito na Hora
              </span>
              <span className={styles.metricLabel}>Nunca requentado, máxima crocância</span>
            </div>

            <div className={styles.metricItem} data-hero-metric>
              <span className={styles.metricValue}>
                <Sparkles size={16} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                Bem Recheado
              </span>
              <span className={styles.metricLabel}>Recheio generoso e tempero caseiro</span>
            </div>

            <div className={styles.metricItem} data-hero-metric>
              <span className={styles.metricValue}>
                <Clock size={16} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                Para Festas
              </span>
              <span className={styles.metricLabel}>Encomendas com agendamento prévio</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
