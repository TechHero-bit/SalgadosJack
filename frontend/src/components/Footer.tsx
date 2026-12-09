import React from 'react';
import { MapPin, Clock, MessageCircle, ArrowUp } from 'lucide-react';
import { useCart } from '../context/CartContext';
import styles from './Footer.module.css';

const InstagramIcon: React.FC<{ size?: number }> = ({ size = 24 }) => (
  <svg
    width={size}
    height={size}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="2"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);

export const Footer: React.FC = () => {
  const { openDrawer } = useCart();

  const scrollToTop = () => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      window.scrollTo({ top: 0 });
      return;
    }

    window.dispatchEvent(new CustomEvent('motion:scroll-to', { detail: '#hero' }));
  };

  return (
    <footer id="contato" className={styles.footer} data-motion-footer>
      <div className="page-shell">
        {/* Top Brand & CTA Row */}
        <div className={styles.topRow} data-motion-footer-group>
          <div className={styles.brandGroup}>
            <div className={styles.footerLogoFrame}>
              <img
                src="/assets/logo.jpg"
                alt="Salgados e Doces Jack Mascotes"
                className={styles.footerLogoImg}
              />
            </div>
            <div className={styles.brandTitles}>
              <span className={styles.brandTagline}>Salgados e Doces</span>
              <span className={styles.brandMainTitle}>Jack</span>
            </div>
          </div>

          <button onClick={openDrawer} className={`btn ${styles.orderBtn}`} data-magnetic>
            <span className={styles.orderBtnInner} data-magnetic-inner>
              <MessageCircle size={18} />
              <span>Fazer Encomenda</span>
            </span>
          </button>
        </div>

        {/* 3 Information Columns from Mockup 3 */}
        <div className={styles.infoGrid}>
          <div className={styles.infoCol} data-motion-footer-group>
            <div className={styles.iconBox}>
              <MapPin size={24} />
            </div>
            <div className={styles.infoContent}>
              <h4 className={styles.infoTitle}>Atendimento Local</h4>
              <p className={styles.infoDesc}>
                Rua Dark de Mattos, 52 — Higienópolis. Consulte a região de entrega para o seu
                endereço ou retire quentinho no nosso balcão.
              </p>
              <a
                href="https://wa.me/5521977907589?text=Ol%C3%A1!%20Gostaria%20de%20consultar%20a%20regi%C3%A3o%20de%20entrega"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.infoLink}
              >
                Consultar área de entrega &rarr;
              </a>
            </div>
          </div>

          <div className={styles.infoCol} data-motion-footer-group>
            <div className={styles.iconBox}>
              <InstagramIcon size={24} />
            </div>
            <div className={styles.infoContent}>
              <h4 className={styles.infoTitle}>Instagram</h4>
              <p className={styles.infoDesc}>
                Acompanhe bastidores da produção, novos sabores da semana e promoções exclusivas.
              </p>
              <a
                href="https://instagram.com/salgadosedocesjack"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.infoLink}
              >
                @salgadosedocesjack &rarr;
              </a>
            </div>
          </div>

          <div className={styles.infoCol} data-motion-footer-group>
            <div className={styles.iconBox}>
              <Clock size={24} />
            </div>
            <div className={styles.infoContent}>
              <h4 className={styles.infoTitle}>Horários de Atendimento</h4>
              <p className={styles.infoDesc}>
                Terça a Domingo: 10h às 22h. Encomendas para festas com agendamento prévio.
              </p>
              <a
                href="https://wa.me/5521977907589?text=Ol%C3%A1!%20Gostaria%20de%20saber%20sobre%20hor%C3%A1rios%20e%20encomendas"
                target="_blank"
                rel="noopener noreferrer"
                className={styles.infoLink}
              >
                Chamar no WhatsApp &rarr;
              </a>
            </div>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className={styles.bottomBar} data-motion-footer-group>
          <p>© 2026 Salgados Jack. Feito com sabor &bull; Todos os direitos reservados.</p>

          <button
            onClick={scrollToTop}
            className={styles.designedWith}
            style={{ display: 'inline-flex', alignItems: 'center', gap: '0.4rem', cursor: 'pointer' }}
          >
            <span>Voltar ao topo</span>
            <ArrowUp size={16} />
          </button>
        </div>
      </div>
    </footer>
  );
};
