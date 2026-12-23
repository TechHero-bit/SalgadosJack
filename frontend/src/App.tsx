import React, { useRef } from 'react';
import { CartProvider } from './context/CartContext';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { Menu } from './components/Menu';
import { KitchenStory } from './components/KitchenStory';
import { Reviews } from './components/Reviews';
import { Footer } from './components/Footer';
import { OrderBar } from './components/OrderBar';
import { CartDrawer } from './components/CartDrawer';
import { useSiteMotion } from './motion/useSiteMotion';

export const App: React.FC = () => {
  const appRef = useRef<HTMLDivElement>(null);
  useSiteMotion(appRef);

  return (
    <CartProvider>
      <div ref={appRef} className="app-container">
        <Header />
        <main>
          <Hero />
          <Menu />
          <Reviews />
          <KitchenStory />
        </main>
        <Footer />
        <OrderBar />
        <CartDrawer />
      </div>
    </CartProvider>
  );
};

export default App;
