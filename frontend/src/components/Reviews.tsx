import React from 'react';
import { Star } from 'lucide-react';
import styles from './Reviews.module.css';

const REVIEWS_DATA = [
  {
    id: 1,
    name: 'Mariana Fernandes',
    occasion: 'Aniversário de 30 Anos',
    text: 'A coxinha chegou pelando de quente e inacreditavelmente crocante! Todo mundo na festa perguntou de onde eram os salgados. O recheio de frango com tempero marcante foi o ponto alto.'
  },
  {
    id: 2,
    name: 'Rodrigo Alcantara',
    occasion: 'Coffee Break Corporativo',
    text: 'Pedimos a Caixa Festa com 100 unidades para um evento de final de ano na empresa. Entrega pontualíssima, embalagem impecável e os kibes com hortelã estavam perfeitos.'
  },
  {
    id: 3,
    name: 'Camila & Lucas',
    occasion: 'Chá de Bebê',
    text: 'A empada amanteigada derrete na boca e o brigadeiro gourmet com confeitos belgas surpreendeu todo mundo! É nítido que é tudo feito artesanalmente com ingredientes de primeira.'
  }
];

export const Reviews: React.FC = () => {
  return (
    <section className={`section-pad ${styles.reviewsSection}`}>
      <div className="page-shell">
        <div className="section-header" style={{ textAlign: 'center' }} data-motion-section>
          <span className="section-tag" style={{ justifyContent: 'center' }}>
            Experiência Comprovada
          </span>
          <h2 className="section-title">
            Quem Provou, <span className="text-gold">Recomenda.</span>
          </h2>
          <p className="section-subtitle" style={{ marginInline: 'auto' }}>
            A satisfação dos nossos clientes é o nosso maior padrão de qualidade.
          </p>
        </div>

        <div className={styles.reviewsGrid} data-motion-list>
          {REVIEWS_DATA.map(review => (
            <div key={review.id} className={styles.reviewCard} data-motion-item data-cursor-card>
              <div className={styles.starsRow} aria-label="5 estrelas">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} size={18} fill="var(--accent-gold)" color="var(--accent-gold)" />
                ))}
              </div>

              <p className={styles.quoteText}>"{review.text}"</p>

              <div className={styles.clientMeta}>
                <span className={styles.clientName}>{review.name}</span>
                <span className={styles.clientOccasion}>{review.occasion}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
