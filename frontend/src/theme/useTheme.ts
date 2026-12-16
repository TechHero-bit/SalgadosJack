import { useCallback, useEffect, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

export type Theme = 'light' | 'dark';

// mesma chave e cores do script inline do index.html, que aplica o tema antes da 1ª pintura
const STORAGE_KEY = 'sj-theme';
const META_COLOR: Record<Theme, string> = { dark: '#08080a', light: '#faf6ee' };

const REVEAL_MS = 700;
const REVEAL_EASING = 'cubic-bezier(0.45, 0, 0.15, 1)';
const VEIL_IN_MS = 160;
const VEIL_OUT_MS = 340;

const currentTheme = (): Theme =>
  document.documentElement.dataset.theme === 'light' ? 'light' : 'dark';

const applyTheme = (theme: Theme) => {
  document.documentElement.dataset.theme = theme;
  document.querySelector('meta[name="theme-color"]')?.setAttribute('content', META_COLOR[theme]);
};

// escolha manual nesta visita, mesmo quando o storage está bloqueado e não guarda nada
let choseThisVisit = false;

const hasSavedChoice = () => {
  if (choseThisVisit) return true;
  try {
    // só conta valor válido: o script inicial também ignora qualquer outro
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved === 'light' || saved === 'dark';
  } catch {
    return false;
  }
};

const saveChoice = (theme: Theme) => {
  choseThisVisit = true;
  try {
    localStorage.setItem(STORAGE_KEY, theme);
  } catch {
    // navegação privada sem storage: o tema vale só até recarregar
  }
};

export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>(currentTheme);
  const switching = useRef(false);

  // enquanto a pessoa não escolher, acompanha o tema do sistema
  useEffect(() => {
    const query = window.matchMedia('(prefers-color-scheme: light)');
    const handleChange = () => {
      if (hasSavedChoice()) return;
      const next: Theme = query.matches ? 'light' : 'dark';
      applyTheme(next);
      setTheme(next);
    };
    // o sistema pode ter mudado entre o script inicial e a montagem
    handleChange();
    query.addEventListener('change', handleChange);
    return () => query.removeEventListener('change', handleChange);
  }, []);

  /** Troca o tema. `origin` é o ponto (em px da viewport) de onde o novo tema se expande. */
  const toggleTheme = useCallback((origin?: { x: number; y: number }) => {
    if (switching.current) return;

    const root = document.documentElement;
    const next: Theme = currentTheme() === 'dark' ? 'light' : 'dark';
    saveChoice(next);

    const commit = () => {
      applyTheme(next);
      flushSync(() => setTheme(next));
    };

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      commit();
      return;
    }

    // sem View Transitions: um véu na cor do fundo atual cobre a tela, o tema troca por baixo
    // e o véu se desfaz. Transicionar as cores direto deixaria texto claro sobre os degradês já
    // claros por um instante (background-image não transiciona).
    if (typeof document.startViewTransition !== 'function') {
      switching.current = true;
      const veil = document.createElement('div');
      veil.setAttribute('aria-hidden', 'true');
      veil.style.cssText =
        'position:fixed;inset:0;z-index:2147483647;pointer-events:none;opacity:0;' +
        `background:${getComputedStyle(document.body).backgroundColor}`;
      document.body.appendChild(veil);
      veil
        .animate({ opacity: [0, 1] }, { duration: VEIL_IN_MS, easing: 'ease-out', fill: 'forwards' })
        .finished.then(() => {
          commit();
          // o véu mantém a cor antiga: ao sumir, revela o tema novo já pronto
          return veil.animate(
            { opacity: [1, 0] },
            { duration: VEIL_OUT_MS, easing: 'ease-in-out', fill: 'forwards' }
          ).finished;
        })
        .catch(() => commit())
        .finally(() => {
          veil.remove();
          switching.current = false;
        });
      return;
    }

    // com View Transitions: o tema novo abre num círculo a partir do botão, por cima de uma
    // foto fixa do tema antigo. As transições CSS ficam desligadas durante a troca para o tema
    // novo já aparecer pronto, sem cores ainda a meio caminho dentro do círculo.
    switching.current = true;
    root.classList.add('theme-switching');

    const { x, y } = origin ?? { x: window.innerWidth / 2, y: 0 };
    const radius = Math.hypot(
      Math.max(x, window.innerWidth - x),
      Math.max(y, window.innerHeight - y)
    );

    const transition = document.startViewTransition(commit);

    transition.ready
      .then(() => {
        root.animate(
          {
            clipPath: [
              `circle(0px at ${x}px ${y}px)`,
              `circle(${radius}px at ${x}px ${y}px)`
            ]
          },
          {
            duration: REVEAL_MS,
            easing: REVEAL_EASING,
            pseudoElement: '::view-transition-new(root)'
          }
        );
      })
      .catch(() => {
        // transição pulada (aba oculta etc.): o tema já foi aplicado pelo commit
      });

    // then com os dois ramos: limpa mesmo se a troca falhar, sem rejeição solta no console
    const cleanup = () => {
      root.classList.remove('theme-switching');
      switching.current = false;
    };
    transition.finished.then(cleanup, cleanup);
  }, []);

  return { theme, toggleTheme };
};
