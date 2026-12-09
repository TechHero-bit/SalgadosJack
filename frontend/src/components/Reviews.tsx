import React, { useRef, useState } from 'react';
import { Play } from 'lucide-react';
import styles from './Reviews.module.css';

// Depoimentos reais gravados por clientes provando os salgados da Jack.
// Vídeos convertidos para H.264 720p; legendas transcritas do áudio original.
const VIDEO_REVIEWS = [
  {
    id: 'depoimento-1',
    src: '/assets/depoimentos/depoimento-1.mp4',
    poster: '/assets/depoimentos/depoimento-1.jpg',
    captions: '/assets/depoimentos/depoimento-1.vtt',
    quote: 'Aprovado, aprovadíssimo! Muito bom.',
    duration: '0:07'
  },
  {
    id: 'depoimento-2',
    src: '/assets/depoimentos/depoimento-2.mp4',
    poster: '/assets/depoimentos/depoimento-2.jpg',
    captions: '/assets/depoimentos/depoimento-2.vtt',
    quote: 'Crocante por fora, macio por dentro, bem recheado. Nota 10!',
    duration: '0:13'
  },
  {
    id: 'depoimento-3',
    src: '/assets/depoimentos/depoimento-3.mp4',
    poster: '/assets/depoimentos/depoimento-3.jpg',
    captions: '/assets/depoimentos/depoimento-3.vtt',
    quote: 'Sensacional! Imagina você assistindo um filminho, um salgadinho de calabresa… Nota 10!',
    duration: '0:20'
  }
];

export const Reviews: React.FC = () => {
  const videoRefs = useRef<Record<string, HTMLVideoElement | null>>({});
  const [startedIds, setStartedIds] = useState<Set<string>>(new Set());

  // Only one testimonial plays at a time
  const pauseOthers = (id: string) => {
    Object.entries(videoRefs.current).forEach(([otherId, video]) => {
      if (otherId !== id && video && !video.paused) video.pause();
    });
  };

  const playVideo = (id: string) => {
    const video = videoRefs.current[id];
    if (!video) return;
    setStartedIds(prev => new Set(prev).add(id));
    void video.play();
  };

  return (
    <section id="depoimentos" className={`section-pad ${styles.reviewsSection}`}>
      <div className="page-shell">
        <div className="section-header" style={{ textAlign: 'center' }} data-motion-section>
          <span className="section-tag" style={{ justifyContent: 'center' }}>
            Depoimentos Reais
          </span>
          <h2 className="section-title">
            Quem Provou, <span className="text-gold">Recomenda.</span>
          </h2>
          <p className="section-subtitle" style={{ marginInline: 'auto' }}>
            Sem roteiro: clientes provando nossos salgados e contando o que acharam.
          </p>
        </div>

        <div className={styles.reviewsGrid} data-motion-list>
          {VIDEO_REVIEWS.map(review => {
            const started = startedIds.has(review.id);
            return (
              <figure key={review.id} className={styles.reviewCard} data-motion-item data-cursor-card>
                <div className={styles.videoFrame}>
                  <video
                    ref={el => {
                      videoRefs.current[review.id] = el;
                    }}
                    className={styles.video}
                    src={review.src}
                    poster={review.poster}
                    preload="none"
                    playsInline
                    controls={started}
                    onPlay={() => pauseOthers(review.id)}
                    aria-label={`Depoimento em vídeo de cliente: ${review.quote}`}
                  >
                    <track kind="captions" src={review.captions} srcLang="pt" label="Português" default />
                  </video>

                  {!started && (
                    <button
                      type="button"
                      className={styles.playOverlay}
                      onClick={() => playVideo(review.id)}
                      aria-label="Assistir depoimento"
                    >
                      <span className={styles.playButton}>
                        <Play size={26} fill="currentColor" strokeWidth={0} />
                      </span>
                      <span className={styles.durationPill}>{review.duration}</span>
                    </button>
                  )}
                </div>

                <figcaption className={styles.quoteText}>“{review.quote}”</figcaption>
              </figure>
            );
          })}
        </div>
      </div>
    </section>
  );
};
