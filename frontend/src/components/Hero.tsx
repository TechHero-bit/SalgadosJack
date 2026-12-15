import React from 'react';
import { ArrowDownRight, MessageCircle, Flame, Sparkles, Clock } from 'lucide-react';
import styles from './Hero.module.css';

export const Hero: React.FC = () => {
  return (
    <section id="hero" className={styles.heroSection}>
      <div className={`page-shell ${styles.heroGrid}`}>
        {/* Left Column: Visual Gourmet Showcase */}
        <div className={styles.visualCol} data-hero-visual>
          <div className={styles.orbitRing} data-hero-orbit aria-hidden="true" />
          <div className={styles.imageAura} data-hero-aura aria-hidden="true" />
          <div className={styles.heroImageContainer} data-hero-depth>
            <img
              src="/assets/produtos/hero-pastel-queijo.jpg"
              alt="Mini pastel de queijo da Salgados Jack aberto, com queijo derretido e fumegante"
              className={styles.heroImage}
              data-hero-image
              loading="eager"
            />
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
            Salgados artesanais, crocantes por fora e generosos por dentro. Feitos com ingredientes
            nobres para transformar qualquer momento em uma celebração inesquecível.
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
                Recheio Nobre
              </span>
              <span className={styles.metricLabel}>Sem miséria, tempero caseiro autêntico</span>
            </div>

            <div className={styles.metricItem} data-hero-metric>
              <span className={styles.metricValue}>
                <Clock size={16} style={{ display: 'inline', marginRight: 4, verticalAlign: 'middle' }} />
                Pontualidade
              </span>
              <span className={styles.metricLabel}>Seu evento abastecido no horário exato</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};
