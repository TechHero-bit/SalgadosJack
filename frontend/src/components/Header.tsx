import React, { useState, useEffect, useRef } from 'react';
import { ShoppingBag, Menu as MenuIcon, X, Sun, Moon } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useTheme } from '../theme/useTheme';
import styles from './Header.module.css';

export const Header: React.FC = () => {
  const { totalUnits, openDrawer } = useCart();
  const { theme, toggleTheme } = useTheme();
  const [scrolled, setScrolled] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let lastScrollY = window.scrollY;
    let ticking = false;

    const handleScroll = () => {
      if (ticking) return;
      ticking = true;

      window.requestAnimationFrame(() => {
        const nextScrollY = window.scrollY;
        setScrolled(nextScrollY > 20);
        setHidden(!mobileOpen && nextScrollY > 180 && nextScrollY > lastScrollY + 2);
        lastScrollY = nextScrollY;
        ticking = false;
      });
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, [mobileOpen]);

  useEffect(() => {
    if (!mobileOpen) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return;
      setMobileOpen(false);
      menuBtnRef.current?.focus();
    };

    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [mobileOpen]);

  const toggleMobileMenu = () => {
    setHidden(false);
    setMobileOpen(previous => !previous);
  };

  return (
    <header
      data-motion-header
      data-menu-open={mobileOpen}
      // foco por teclado dentro do cabeçalho recolhido: traz ele de volta à vista
      onFocus={() => setHidden(false)}
      // o Tab saiu do cabeçalho: fecha o menu para não cobrir o que recebeu o foco
      onBlur={event => {
        if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
          setMobileOpen(false);
        }
      }}
      className={`${styles.header} ${scrolled ? styles.headerScrolled : ''} ${
        hidden ? styles.headerHidden : ''
      }`}
    >
      <div className={`page-shell ${styles.navContainer}`}>
        <a href="#hero" className={styles.brand} aria-label="Salgados Jack Página Inicial">
          <div className={styles.logoWrapper}>
            <img src="/assets/logo.jpg" alt="Mascotes Salgados Jack" className={styles.logoImg} />
          </div>
          <div className={styles.brandText}>
            <span className={styles.brandName}>
              Salgados <span>Jack</span>
            </span>
            <span className={styles.brandTag}>Artesanal &bull; Frito na Hora</span>
          </div>
        </a>

        <nav aria-label="Navegação Principal">
          <ul className={styles.navLinks}>
            <li>
              <a href="#cardapio" className={styles.navLink}>
                Cardápio
              </a>
            </li>
            <li>
              <a href="#cozinha" className={styles.navLink}>
                Nossa Cozinha
              </a>
            </li>
            <li>
              <a href="#diferenciais" className={styles.navLink}>
                Diferenciais
              </a>
            </li>
            <li>
              <a href="#contato" className={styles.navLink}>
                Contato
              </a>
            </li>
          </ul>
        </nav>

        <div className={styles.actions}>
          <button
            type="button"
            className={styles.themeToggle}
            onClick={event => {
              const box = event.currentTarget.getBoundingClientRect();
              toggleTheme({ x: box.left + box.width / 2, y: box.top + box.height / 2 });
            }}
            aria-label={theme === 'dark' ? 'Ativar tema claro' : 'Ativar tema escuro'}
            title={theme === 'dark' ? 'Tema claro' : 'Tema escuro'}
          >
            {/* key troca o ícone e reinicia a animação de entrada */}
            <span key={theme} className={styles.themeIcon} aria-hidden="true">
              {theme === 'dark' ? <Moon size={18} strokeWidth={2.2} /> : <Sun size={19} strokeWidth={2.2} />}
            </span>
          </button>

          <button
            onClick={openDrawer}
            className={styles.cartPill}
            aria-label={`Abrir sacola com ${totalUnits} unidades`}
            data-magnetic
          >
            <span className={styles.cartPillInner} data-magnetic-inner>
              <ShoppingBag size={18} strokeWidth={2.4} />
              <span className={styles.cartLabel}>Pedido</span>
              {totalUnits > 0 && <span className={styles.badgeCount}>{totalUnits}</span>}
            </span>
          </button>

          <button
            ref={menuBtnRef}
            className={styles.mobileMenuBtn}
            onClick={toggleMobileMenu}
            aria-label={mobileOpen ? 'Fechar menu' : 'Abrir menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={24} /> : <MenuIcon size={24} />}
          </button>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      <div
        className={`${styles.mobileOverlay} ${mobileOpen ? styles.mobileOverlayOpen : ''}`}
        aria-hidden={!mobileOpen}
        inert={!mobileOpen} /* fechado, sai da ordem do Tab */
      >
        <ul className={styles.mobileLinksList}>
          <li>
            <a
              href="#cardapio"
              className={styles.mobileLink}
              onClick={() => setMobileOpen(false)}
            >
              Cardápio
            </a>
          </li>
          <li>
            <a
              href="#cozinha"
              className={styles.mobileLink}
              onClick={() => setMobileOpen(false)}
            >
              Nossa Cozinha
            </a>
          </li>
          <li>
            <a
              href="#diferenciais"
              className={styles.mobileLink}
              onClick={() => setMobileOpen(false)}
            >
              Diferenciais
            </a>
          </li>
          <li>
            <a
              href="#contato"
              className={styles.mobileLink}
              onClick={() => setMobileOpen(false)}
            >
              Contato
            </a>
          </li>
        </ul>
      </div>
    </header>
  );
};
