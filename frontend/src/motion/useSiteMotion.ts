import { RefObject, useLayoutEffect } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';

gsap.registerPlugin(ScrollTrigger);

type MotionRoot = RefObject<HTMLElement | null>;

const SELECTORS = {
  header: '[data-motion-header]',
  section: '[data-motion-section]',
  list: '[data-motion-list]',
  item: '[data-motion-item]',
  image: '[data-motion-image]',
  magnetic: '[data-magnetic]',
  cursorCard: '[data-cursor-card]'
} as const;

export const useSiteMotion = (rootRef: MotionRoot) => {
  useLayoutEffect(() => {
    const root = rootRef.current;
    if (!root) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');
    if (reducedMotion.matches) return;

    const compactMotion = window.matchMedia('(max-width: 900px)').matches;
    const finePointer = window.matchMedia('(hover: hover) and (pointer: fine) and (min-width: 901px)');
    const lenis = new Lenis({
      duration: 1.05,
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.05
    });

    const updateLenis = (time: number) => lenis.raf(time * 1000);
    const updateScrollTrigger = () => ScrollTrigger.update();

    lenis.on('scroll', updateScrollTrigger);
    gsap.ticker.add(updateLenis);
    gsap.ticker.lagSmoothing(0);

    const handleScrollLock = (event: Event) => {
      const shouldLock = (event as CustomEvent<boolean>).detail;
      if (shouldLock) lenis.stop();
      else lenis.start();
    };

    const handleScrollRequest = (event: Event) => {
      const target = (event as CustomEvent<string>).detail;
      const element = document.querySelector<HTMLElement>(target);
      if (element) lenis.scrollTo(element, { offset: target === '#hero' ? 0 : -76, duration: 1.05 });
    };

    window.addEventListener('motion:scroll-lock', handleScrollLock);
    window.addEventListener('motion:scroll-to', handleScrollRequest);

    const anchorLinks = Array.from(root.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
    const handleAnchorClick = (event: Event) => {
      const link = event.currentTarget as HTMLAnchorElement;
      const target = link.getAttribute('href');
      if (!target || target === '#') return;

      const element = document.querySelector<HTMLElement>(target);
      if (!element) return;

      event.preventDefault();
      lenis.scrollTo(element, { offset: -76, duration: 1.05 });
    };

    anchorLinks.forEach(link => link.addEventListener('click', handleAnchorClick));

    // foco por teclado num bloco ainda não revelado: mostra na hora, sem esperar a rolagem
    const focusReveal = new AbortController();
    const revealOnFocus = (block: Element, tween: gsap.core.Tween) => {
      block.addEventListener(
        'focusin',
        () => {
          tween.scrollTrigger?.kill();
          tween.progress(1);
        },
        { once: true, signal: focusReveal.signal }
      );
    };

    let responsiveMotion: ReturnType<typeof gsap.matchMedia> | undefined;
    const context = gsap.context(() => {
      const header = root.querySelector(SELECTORS.header);
      const heroVisual = root.querySelector('[data-hero-visual]');
      const heroImage = root.querySelector('[data-hero-image]');
      const heroAura = root.querySelector('[data-hero-aura]');
      const heroOrbit = root.querySelector('[data-hero-orbit]');
      const heroEyebrow = root.querySelector('[data-hero-eyebrow]');
      const heroTitleLines = gsap.utils.toArray<HTMLElement>('[data-hero-title]', root);
      const heroDescription = root.querySelector('[data-hero-description]');
      const heroCtas = gsap.utils.toArray<HTMLElement>('[data-hero-cta]', root);
      const heroBadge = root.querySelector('[data-hero-badge]');
      const heroMetrics = gsap.utils.toArray<HTMLElement>('[data-hero-metric]', root);

      const intro = gsap.timeline({ defaults: { ease: 'power4.out' } });
      intro
        .from(header, { y: -24, autoAlpha: 0, duration: 0.72, clearProps: 'transform,opacity,visibility' })
        .from(
          heroVisual,
          {
            clipPath: 'inset(7% 7% 7% 7% round 20px)',
            scale: 0.965,
            autoAlpha: 0,
            duration: 1.05,
            clearProps: 'clipPath,opacity,visibility'
          },
          0.08
        )
        .from(heroImage, { scale: 1.12, duration: 1.25, ease: 'expo.out', clearProps: 'transform' }, 0.1)
        .from(heroAura, { scale: 0.72, autoAlpha: 0, duration: 1.15 }, 0.12)
        .from(heroOrbit, { autoAlpha: 0, duration: 1.2, clearProps: 'opacity,visibility' }, 0.12)
        .from(heroEyebrow, { x: 24, autoAlpha: 0, duration: 0.6 }, 0.22)
        .from(
          heroTitleLines,
          { yPercent: 105, clipPath: 'inset(0 0 100% 0)', autoAlpha: 0, duration: 0.86, stagger: 0.09 },
          0.3
        )
        .from(heroDescription, { y: 24, autoAlpha: 0, duration: 0.66 }, 0.52)
        .from(heroCtas, { y: 18, autoAlpha: 0, duration: 0.56, stagger: 0.07 }, 0.62)
        .from(heroBadge, { x: -18, scale: 0.96, autoAlpha: 0, duration: 0.55 }, 0.66)
        .from(heroMetrics, { y: 16, autoAlpha: 0, duration: 0.54, stagger: 0.065 }, 0.75);

      gsap.utils.toArray<HTMLElement>(SELECTORS.section, root).forEach(section => {
        const tag = section.querySelector('.section-tag');
        const title = section.querySelector('.section-title');
        const copy = section.querySelector('.section-subtitle, [data-motion-copy]');

        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: section,
            start: 'top 82%',
            once: true
          },
          defaults: { ease: 'power4.out' }
        });

        timeline
          .from(tag, { x: -22, autoAlpha: 0, duration: 0.48 })
          .from(
            title,
            {
              y: compactMotion ? 22 : 32,
              clipPath: 'inset(0 0 100% 0)',
              autoAlpha: 0,
              duration: compactMotion ? 0.62 : 0.74
            },
            '-=0.26'
          );

        if (copy) {
          timeline.from(copy, { y: compactMotion ? 16 : 22, autoAlpha: 0, duration: 0.62 }, '-=0.42');
        }
      });

      gsap.utils.toArray<HTMLElement>(SELECTORS.list, root).forEach(list => {
        const items = Array.from(list.querySelectorAll<HTMLElement>(`:scope > ${SELECTORS.item}`));
        if (!items.length) return;

        const tween = gsap.from(items, {
          y: compactMotion ? 20 : 34,
          scale: 0.985,
          // opacity, não autoAlpha: com visibility hidden o Tab pularia os itens ainda não revelados
          opacity: 0,
          duration: compactMotion ? 0.58 : 0.72,
          stagger: compactMotion ? 0.055 : 0.075,
          ease: 'power4.out',
          clearProps: 'transform,opacity',
          scrollTrigger: {
            trigger: list,
            start: 'top 84%',
            once: true
          }
        });
        revealOnFocus(list, tween);
      });

      gsap.utils.toArray<HTMLElement>(SELECTORS.image, root).forEach(frame => {
        const image = frame.querySelector('img');
        const timeline = gsap.timeline({
          scrollTrigger: {
            trigger: frame,
            start: 'top 86%',
            once: true
          }
        });

        timeline
          .from(frame, { clipPath: 'inset(0 100% 0 0 round 14px)', duration: 0.9, ease: 'expo.inOut' })
          .from(image, { scale: 1.1, duration: 1.05, ease: 'power4.out' }, 0.08);
      });

      const specialBanner = root.querySelector('[data-motion-special]');
      if (specialBanner) {
        const specialParts = Array.from(specialBanner.querySelectorAll<HTMLElement>('[data-motion-part]'));
        const tween = gsap.from(specialParts, {
          x: 28,
          opacity: 0,
          duration: 0.68,
          stagger: 0.07,
          ease: 'power4.out',
          scrollTrigger: {
            trigger: specialBanner,
            start: 'top 80%',
            once: true
          }
        });
        revealOnFocus(specialBanner, tween);
      }

      const footer = root.querySelector('[data-motion-footer]');
      if (footer) {
        const footerGroups = Array.from(footer.querySelectorAll<HTMLElement>('[data-motion-footer-group]'));
        const tween = gsap.from(footerGroups, {
          y: 26,
          opacity: 0,
          duration: 0.7,
          stagger: 0.08,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: footer,
            start: 'top 88%',
            once: true
          }
        });
        revealOnFocus(footer, tween);
      }

      responsiveMotion = gsap.matchMedia();
      responsiveMotion.add('(min-width: 901px)', () => {
        if (heroVisual) {
          gsap.to(heroVisual, {
            yPercent: 8,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.2
            }
          });
        }

        if (heroAura) {
          gsap.to(heroAura, {
            x: 24,
            y: -28,
            scale: 1.08,
            ease: 'none',
            scrollTrigger: {
              trigger: '#hero',
              start: 'top top',
              end: 'bottom top',
              scrub: 1.5
            }
          });
        }

        const watermark = root.querySelector('[data-motion-watermark]');
        if (watermark) {
          gsap.fromTo(
            watermark,
            { xPercent: 5 },
            {
              xPercent: -5,
              ease: 'none',
              scrollTrigger: {
                trigger: watermark.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.4
              }
            }
          );
        }

        const specialImage = root.querySelector('[data-special-parallax]');
        if (specialImage) {
          gsap.fromTo(
            specialImage,
            { yPercent: -4, scale: 1.08 },
            {
              yPercent: 4,
              scale: 1.03,
              ease: 'none',
              scrollTrigger: {
                trigger: specialImage.parentElement,
                start: 'top bottom',
                end: 'bottom top',
                scrub: 1.1
              }
            }
          );
        }
      });
    }, root);

    const magneticElements = Array.from(root.querySelectorAll<HTMLElement>(SELECTORS.magnetic));
    const magneticCleanups: Array<() => void> = [];

    if (finePointer.matches) {
      magneticElements.forEach(element => {
        const inner = element.querySelector<HTMLElement>('[data-magnetic-inner]');
        if (!inner) return;

        const move = (event: PointerEvent) => {
          const rect = element.getBoundingClientRect();
          const x = event.clientX - (rect.left + rect.width / 2);
          const y = event.clientY - (rect.top + rect.height / 2);
          gsap.to(inner, {
            x: x * 0.045,
            y: y * 0.06,
            duration: 0.28,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        };
        const leave = () => {
          gsap.to(inner, { x: 0, y: 0, duration: 0.38, ease: 'power3.out', overwrite: 'auto' });
        };

        element.addEventListener('pointermove', move);
        element.addEventListener('pointerleave', leave);
        magneticCleanups.push(() => {
          element.removeEventListener('pointermove', move);
          element.removeEventListener('pointerleave', leave);
          gsap.killTweensOf(inner);
          gsap.set(inner, { clearProps: 'transform' });
        });
      });

      const heroDepthArea = root.querySelector<HTMLElement>('[data-hero-visual]');
      const heroDepth = root.querySelector<HTMLElement>('[data-hero-depth]');
      if (heroDepthArea && heroDepth) {
        const moveDepth = (event: PointerEvent) => {
          const rect = heroDepthArea.getBoundingClientRect();
          const x = ((event.clientX - rect.left) / rect.width - 0.5) * 2;
          const y = ((event.clientY - rect.top) / rect.height - 0.5) * 2;
          gsap.to(heroDepth, {
            x: x * 7,
            y: y * 5,
            rotationY: x * 1.2,
            rotationX: y * -1.2,
            duration: 0.8,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        };
        const resetDepth = () => {
          gsap.to(heroDepth, {
            x: 0,
            y: 0,
            rotationX: 0,
            rotationY: 0,
            duration: 0.85,
            ease: 'power3.out',
            overwrite: 'auto'
          });
        };

        heroDepthArea.addEventListener('pointermove', moveDepth);
        heroDepthArea.addEventListener('pointerleave', resetDepth);
        magneticCleanups.push(() => {
          heroDepthArea.removeEventListener('pointermove', moveDepth);
          heroDepthArea.removeEventListener('pointerleave', resetDepth);
          gsap.killTweensOf(heroDepth);
          gsap.set(heroDepth, { clearProps: 'transform' });
        });
      }
    }

    let activeCard: HTMLElement | null = null;
    const handlePointerMove = (event: PointerEvent) => {
      if (!finePointer.matches) return;
      const target = event.target as Element | null;
      const card = target?.closest<HTMLElement>(SELECTORS.cursorCard) ?? null;

      if (activeCard && activeCard !== card) {
        activeCard.style.setProperty('--glow-opacity', '0');
      }

      activeCard = card;
      if (!card) return;

      const rect = card.getBoundingClientRect();
      card.style.setProperty('--pointer-x', `${event.clientX - rect.left}px`);
      card.style.setProperty('--pointer-y', `${event.clientY - rect.top}px`);
      card.style.setProperty('--glow-opacity', '1');
    };

    const handlePointerLeave = () => {
      activeCard?.style.setProperty('--glow-opacity', '0');
      activeCard = null;
    };

    root.addEventListener('pointermove', handlePointerMove);
    root.addEventListener('pointerleave', handlePointerLeave);

    const refresh = () => ScrollTrigger.refresh();
    let isActive = true;
    document.fonts?.ready.then(() => {
      if (isActive) refresh();
    });
    window.addEventListener('load', refresh, { once: true });

    return () => {
      isActive = false;
      window.removeEventListener('load', refresh);
      root.removeEventListener('pointermove', handlePointerMove);
      root.removeEventListener('pointerleave', handlePointerLeave);
      magneticCleanups.forEach(cleanup => cleanup());
      anchorLinks.forEach(link => link.removeEventListener('click', handleAnchorClick));
      window.removeEventListener('motion:scroll-lock', handleScrollLock);
      window.removeEventListener('motion:scroll-to', handleScrollRequest);
      focusReveal.abort();
      responsiveMotion?.revert();
      context.revert();
      lenis.off('scroll', updateScrollTrigger);
      gsap.ticker.remove(updateLenis);
      gsap.ticker.lagSmoothing(500, 33);
      lenis.destroy();
    };
  }, [rootRef]);
};
