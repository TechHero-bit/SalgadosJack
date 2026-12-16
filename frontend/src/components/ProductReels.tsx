import React, { useEffect, useRef, useState } from 'react';
import { Pause, Plus, X } from 'lucide-react';
import { PackSize, Product } from '../types';
import { useCart } from '../context/CartContext';
import { packPrice, packSizesOf } from '../data/products';
import { PackPicker } from './PackPicker';
import styles from './ProductReels.module.css';

/** Duração de um ciclo do zoom quando o produto ainda não tem vídeo (ms). */
const PHOTO_DURATION_MS = 7000;
const SWIPE_CLOSE_THRESHOLD = 70;
const HOLD_DELAY_MS = 220;

interface ProductReelsProps {
  /** Cada produto abre só o próprio vídeo: não há fila com os outros produtos. */
  product: Product;
  /** Pacote já escolhido no card, para o Reels abrir no mesmo. */
  initialPack: PackSize;
  onClose: () => void;
}

const formatPrice = (val: number) =>
  val.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });

export const ProductReels: React.FC<ProductReelsProps> = ({ product, initialPack, onClose }) => {
  const { addToCart } = useCart();
  const [pack, setPack] = useState<PackSize>(initialPack);
  const [tapPaused, setTapPaused] = useState(false);
  const [holdPaused, setHoldPaused] = useState(false);
  const [videoFailed, setVideoFailed] = useState(false);

  const dialogRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const fillRef = useRef<HTMLSpanElement>(null);
  const pointerStart = useRef<{ x: number; y: number } | null>(null);
  const holdTimer = useRef<number | undefined>(undefined);
  const wasHold = useRef(false);

  const paused = tapPaused || holdPaused;
  const isVideo = Boolean(product.video) && !videoFailed;

  // Trava o scroll da página (Lenis) e devolve o foco ao fechar
  useEffect(() => {
    const previousFocus = document.activeElement as HTMLElement | null;
    window.dispatchEvent(new CustomEvent('motion:scroll-lock', { detail: true }));
    document.body.style.overflow = 'hidden';
    closeBtnRef.current?.focus();
    return () => {
      window.clearTimeout(holdTimer.current);
      window.dispatchEvent(new CustomEvent('motion:scroll-lock', { detail: false }));
      document.body.style.overflow = '';
      previousFocus?.focus?.();
    };
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        onClose();
        return;
      }
      const target = event.target as HTMLElement | null;
      const onControl = Boolean(target?.closest('button, a, input, textarea, select'));
      if (event.key === ' ' && !onControl) {
        event.preventDefault();
        setTapPaused(p => !p);
      } else if (event.key === 'Tab') {
        // Mantém o foco dentro do modal
        const focusables = dialogRef.current?.querySelectorAll<HTMLElement>('button:not([disabled])');
        if (!focusables || focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        const active = document.activeElement;
        const inside = dialogRef.current?.contains(active);
        if (event.shiftKey && (active === first || !inside)) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && (active === last || !inside)) {
          event.preventDefault();
          first.focus();
        }
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [onClose]);

  // Sincroniza play/pause do vídeo com o estado
  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (paused) video.pause();
    else video.play().catch(() => undefined);
  }, [paused, isVideo]);

  // Barra de progresso acompanha o vídeo (que repete em loop)
  useEffect(() => {
    if (!isVideo) return;
    let frame = 0;
    const tick = () => {
      const video = videoRef.current;
      const fill = fillRef.current;
      if (video && fill && video.duration > 0) {
        fill.style.transform = `scaleX(${video.currentTime / video.duration})`;
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [isVideo]);

  const handlePointerDown = (event: React.PointerEvent) => {
    pointerStart.current = { x: event.clientX, y: event.clientY };
    wasHold.current = false;
    holdTimer.current = window.setTimeout(() => {
      wasHold.current = true;
      setHoldPaused(true);
    }, HOLD_DELAY_MS);
  };

  const handlePointerUp = (event: React.PointerEvent) => {
    window.clearTimeout(holdTimer.current);
    const start = pointerStart.current;
    pointerStart.current = null;
    setHoldPaused(false);
    if (!start) return;

    const dy = event.clientY - start.y;
    if (dy > SWIPE_CLOSE_THRESHOLD && Math.abs(dy) > Math.abs(event.clientX - start.x)) {
      onClose();
      return;
    }
    if (wasHold.current) return;
    setTapPaused(p => !p);
  };

  const handlePointerCancel = () => {
    window.clearTimeout(holdTimer.current);
    pointerStart.current = null;
    setHoldPaused(false);
  };

  const handleAdd = () => {
    onClose();
    addToCart(product, pack);
  };

  return (
    <div
      className={styles.backdrop}
      data-theme="dark" /* o player é sempre escuro, em qualquer tema */
      onClick={event => {
        if (event.target === event.currentTarget) onClose();
      }}
      data-lenis-prevent
    >
      <div
        ref={dialogRef}
        className={styles.viewer}
        role="dialog"
        aria-modal="true"
        aria-label={`Vídeo do produto: ${product.name}`}
      >
        {/* Mídia */}
        <div
          className={styles.stage}
          onPointerDown={handlePointerDown}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerCancel}
          onPointerLeave={handlePointerCancel}
          onContextMenu={event => event.preventDefault()}
        >
          <img src={product.image} alt="" aria-hidden className={styles.ambient} />

          {isVideo ? (
            <video
              ref={videoRef}
              className={styles.media}
              src={product.video}
              poster={product.image}
              aria-label={`Vídeo de ${product.name}`}
              muted
              loop
              playsInline
              autoPlay
              preload="auto"
              onError={() => setVideoFailed(true)}
            />
          ) : (
            <img
              src={product.image}
              alt={product.name}
              className={`${styles.media} ${styles.kenBurns} ${styles.zoomIn}`}
              style={{
                animationDuration: `${PHOTO_DURATION_MS}ms`,
                animationIterationCount: 'infinite',
                animationDirection: 'alternate',
                animationPlayState: paused ? 'paused' : 'running'
              }}
              draggable={false}
            />
          )}

          <div className={styles.sheen} aria-hidden />
          <div className={styles.shadeTop} aria-hidden />
          <div className={styles.shadeBottom} aria-hidden />

          {paused && (
            <div className={styles.pauseBadge} aria-hidden>
              <Pause size={28} fill="currentColor" />
            </div>
          )}
        </div>

        {/* Topo: progresso + fechar */}
        <div className={styles.top}>
          <div className={styles.progress} aria-hidden>
            <span className={styles.track}>
              {isVideo ? (
                <span ref={fillRef} className={styles.fillLive} />
              ) : (
                <span
                  className={styles.fill}
                  style={{
                    animationDuration: `${PHOTO_DURATION_MS}ms`,
                    animationIterationCount: 'infinite',
                    animationPlayState: paused ? 'paused' : 'running'
                  }}
                />
              )}
            </span>
          </div>

          <div className={styles.topRow}>
            <span className={styles.counter}>{product.categoryLabel}</span>
            <div className={styles.topActions}>
              <button
                ref={closeBtnRef}
                className={styles.iconBtn}
                onClick={onClose}
                aria-label="Fechar"
              >
                <X size={20} />
              </button>
            </div>
          </div>
        </div>

        {/* Rodapé: informações do produto */}
        <div className={styles.info}>
          <div className={styles.tags}>
            <span className={styles.reelsTag}>Reels do salgado</span>
            {product.badge && <span className={styles.categoryChip}>{product.badge}</span>}
          </div>

          <h3 className={styles.name}>{product.name}</h3>

          <div className={styles.priceRow}>
            <span className={styles.price}>{formatPrice(packPrice(product, pack))}</span>
            <span className={styles.unit}>{pack} unidades</span>
            <span className={styles.tapHint}>Toque para pausar</span>
          </div>

          <p className={styles.description}>{product.description}</p>

          {packSizesOf(product).length > 1 && (
            <PackPicker
              sizes={packSizesOf(product)}
              value={pack}
              onChange={setPack}
              productName={product.name}
              className={styles.packPicker}
            />
          )}

          <button className={styles.addBtn} onClick={handleAdd}>
            <Plus size={18} strokeWidth={3} />
            Adicionar à sacola
          </button>
        </div>
      </div>
    </div>
  );
};
