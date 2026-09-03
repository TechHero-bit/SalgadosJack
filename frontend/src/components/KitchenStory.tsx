import React from 'react';
import { ChefHat, Flame, PartyPopper } from 'lucide-react';
import styles from './KitchenStory.module.css';

export const KitchenStory: React.FC = () => {
  return (
    <section id="cozinha" className={`section-pad ${styles.kitchenSection}`}>
      <span className={styles.watermarkJack} data-motion-watermark aria-hidden="true">
        JACK
      </span>

      <div className={`page-shell ${styles.kitchenContainer}`}>
        {/* Editorial Section Header */}
        <div className={styles.headerWrap} data-motion-section>
          <div className="section-header" style={{ marginBottom: 0 }}>
            <span className="section-tag">Da Nossa Cozinha</span>
            <h2 className="section-title">
              O Sabor Mora nos <span className="text-gold">Detalhes.</span>
            </h2>
          </div>

          <p className={styles.leadParagraph} data-motion-copy>
            Ingredientes escolhidos a dedo, tempero marcante e produção 100% artesanal. Aqui, cada
            salgado e doce sai da bancada com textura, aroma e presença de protagonista.
          </p>
        </div>

        {/* The 3 Pillars from Mockup 3 */}
        <div className={styles.pillarsGrid} id="diferenciais" data-motion-list>
          <div className={styles.pillarCard} data-motion-item data-cursor-card>
            <div className={styles.iconWrapper}>
              <ChefHat size={30} strokeWidth={2.2} />
            </div>
            <h3 className={styles.pillarTitle}>Feito à Mão</h3>
            <p className={styles.pillarDesc}>
              Receitas familiares preparadas em pequenos lotes diários. Modelagem manual com recheio
              generoso e o carinho impresso em cada unidade.
            </p>
          </div>

          <div className={styles.pillarCard} data-motion-item data-cursor-card>
            <div className={styles.iconWrapper}>
              <Flame size={30} strokeWidth={2.2} />
            </div>
            <h3 className={styles.pillarTitle}>Frito na Hora</h3>
            <p className={styles.pillarDesc}>
              Casquinha ultracrocante, recheio fumegante e o ponto dourado milimetricamente perfeito.
              Você recebe na temperatura ideal para degustar.
            </p>
          </div>

          <div className={styles.pillarCard} data-motion-item data-cursor-card>
            <div className={styles.iconWrapper}>
              <PartyPopper size={30} strokeWidth={2.2} />
            </div>
            <h3 className={styles.pillarTitle}>Para Celebrar</h3>
            <p className={styles.pillarDesc}>
              Encomendas sob medida para festas de aniversário, confraternizações empresariais, reuniões
              de amigos ou o lanche especial do fim de semana.
            </p>
          </div>
        </div>

        {/* Mascot Origin Seal */}
        <div className={styles.mascotBanner} data-motion-list data-cursor-card>
          <div className={styles.mascotLogoFrame} data-motion-item>
            <img
              src="/assets/logo.jpg"
              alt="Mascotes Coxinha e Brigadeiro Jack"
              className={styles.mascotLogoImg}
            />
          </div>

          <div className={styles.mascotText} data-motion-item>
            <h4 className={styles.mascotHeading}>
              A Autêntica Parceria <span>Jack</span>
            </h4>
            <p className={styles.mascotDesc}>
              Do salgado frito sequinho ao brigadeiro gourmet enrolado com chocolate nobre. Nossa
              dupla nasceu para garantir que ninguém saia da mesa sem a experiência completa da boa
              gastronomia afetiva brasileira.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
