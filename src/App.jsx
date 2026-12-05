import React, { useState, useRef, useEffect, useCallback } from 'react';
import Header from './components/Header';
import CinematicMasterExperience from './components/CinematicMasterExperience';
import CategoryGrid from './components/CategoryGrid';
import CategoryPage from './components/CategoryPage';
import ProductDetailPage from './components/ProductDetailPage';
import CraftsmanshipJourneyBanner from './components/CraftsmanshipJourneyBanner';
import ProductGrid from './components/ProductGrid';
import BespokeSection from './components/BespokeSection';
import OurPromiseSection from './components/OurPromiseSection';
import AboutSection from './components/AboutSection';
import ContactSection from './components/ContactSection';
import Footer from './components/Footer';
import BespokeModal from './components/BespokeModal';
import SearchModal from './components/SearchModal';
import AdminPanel from './components/admin/AdminPanel';
import { useCatalog } from './context/CatalogContext';
import { cancelSmoothScroll, scrollToElementById, smoothScrollToY, syncSmoothScroll, useSmoothScroll } from './utils/scroll';

function checkIsAdminUrl() {
  if (typeof window === 'undefined') return false;
  const hash = (window.location.hash || '').toLowerCase();
  const pathname = (window.location.pathname || '').toLowerCase().replace(/\/+$/, '');
  return hash === '#admin' || hash.startsWith('#/admin') || pathname.endsWith('/admin');
}

export default function App() {
  const { products: PRODUCTS, refreshCatalog } = useCatalog();
  const [isAdminRoute, setIsAdminRoute] = useState(checkIsAdminUrl);
  useSmoothScroll(!isAdminRoute);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [consultationModalOpen, setConsultationModalOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [notification, setNotification] = useState(null);
  const [currentView, setCurrentView] = useState('home');
  const [previousView, setPreviousView] = useState('home');
  const [activeCategory, setActiveCategory] = useState('rings');

  const homeScrollYRef = useRef(0);
  const categoryScrollYRef = useRef(0);
  const currentViewRef = useRef(currentView);
  const activeCategoryRef = useRef(activeCategory);
  const productsRef = useRef(PRODUCTS);

  useEffect(() => {
    productsRef.current = PRODUCTS;
  }, [PRODUCTS]);

  useEffect(() => {
    currentViewRef.current = currentView;
  }, [currentView]);

  useEffect(() => {
    activeCategoryRef.current = activeCategory;
  }, [activeCategory]);

  // Keep selectedProduct synced with live catalog edits
  useEffect(() => {
    if (!selectedProduct) return;
    const updated = PRODUCTS.find((p) => p.id === selectedProduct.id);
    if (updated) {
      setSelectedProduct(updated);
    }
  }, [PRODUCTS]);

  // Seed initial history state on mount and support browser Back/Forward + Admin hash navigation
  useEffect(() => {
    const syncAdminRoute = () => {
      const nextAdmin = checkIsAdminUrl();
      setIsAdminRoute(nextAdmin);
      if (!nextAdmin) {
        refreshCatalog();
      }
    };

    if (!checkIsAdminUrl() && !window.history.state?.razoView) {
      window.history.replaceState({ razoView: 'home' }, '');
    }

    const handlePopState = (e) => {
      const nextAdmin = checkIsAdminUrl();
      setIsAdminRoute(nextAdmin);
      if (nextAdmin) return;

      cancelSmoothScroll();
      const state = e.state;

      if (!state || !state.razoView || state.razoView === 'home') {
        const savedY = homeScrollYRef.current;
        setCurrentView('home');
        setSelectedProduct(null);
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            window.scrollTo(0, savedY);
            syncSmoothScroll(savedY);
          });
        });
        return;
      }

      if (state.razoView === 'category') {
        if (currentViewRef.current === 'home') {
          homeScrollYRef.current = window.scrollY;
        }
        setActiveCategory(state.categoryId || 'rings');
        setPreviousView('home');
        setCurrentView('category');
        const restoreY = currentViewRef.current === 'product' ? categoryScrollYRef.current : 0;
        requestAnimationFrame(() => {
          window.scrollTo(0, restoreY);
          syncSmoothScroll(restoreY);
        });
        return;
      }

      if (state.razoView === 'product') {
        const liveProducts = productsRef.current;
        const prod = liveProducts.find((p) => p.id === state.productId) || liveProducts[0];
        setPreviousView(state.previousView || 'home');
        setSelectedProduct(prod);
        setCurrentView('product');
        requestAnimationFrame(() => {
          window.scrollTo(0, 0);
          syncSmoothScroll(0);
        });
      }
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('hashchange', syncAdminRoute);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('hashchange', syncAdminRoute);
    };
  }, [refreshCatalog]);

  const saveCurrentScroll = useCallback(() => {
    if (currentViewRef.current === 'home') {
      homeScrollYRef.current = window.scrollY;
    } else if (currentViewRef.current === 'category') {
      categoryScrollYRef.current = window.scrollY;
    }
  }, []);

  const handleSelectCategory = useCallback((catId) => {
    cancelSmoothScroll();
    saveCurrentScroll();
    setPreviousView(currentViewRef.current);
    setActiveCategory(catId);
    setCurrentView('category');
    window.history.pushState(
      { razoView: 'category', categoryId: catId },
      '',
      `#category-${catId}`
    );
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      syncSmoothScroll(0);
    });
  }, [saveCurrentScroll]);

  const handleSelectProduct = useCallback((prod) => {
    cancelSmoothScroll();
    saveCurrentScroll();
    const prev = currentViewRef.current;
    setPreviousView(prev);
    setSelectedProduct(prod);
    setCurrentView('product');
    window.history.pushState(
      { razoView: 'product', productId: prod.id, previousView: prev },
      '',
      `#product-${prod.id}`
    );
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      syncSmoothScroll(0);
    });
  }, [saveCurrentScroll]);

  const handleNavigateHome = useCallback(({ restoreScroll = false } = {}) => {
    cancelSmoothScroll();
    if (currentViewRef.current !== 'home') {
      setCurrentView('home');
      window.history.pushState({ razoView: 'home' }, '', window.location.pathname);
    }
    const targetY = restoreScroll ? homeScrollYRef.current : 0;
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        if (restoreScroll) {
          window.scrollTo(0, targetY);
          syncSmoothScroll(targetY);
        } else {
          smoothScrollToY(0);
        }
      });
    });
  }, []);

  const handleNavigateToSection = useCallback((sectionId) => {
    cancelSmoothScroll();
    if (currentViewRef.current !== 'home') {
      setCurrentView('home');
      window.history.pushState({ razoView: 'home' }, '', `#${sectionId}`);
      requestAnimationFrame(() => {
        requestAnimationFrame(() => {
          setTimeout(() => {
            scrollToElementById(sectionId, { offset: 76, duration: 1.25 });
          }, 40);
        });
      });
    } else {
      scrollToElementById(sectionId, { offset: 76, duration: 1.25 });
    }
  }, []);

  const handleBack = useCallback(() => {
    cancelSmoothScroll();
    if (currentViewRef.current === 'product') {
      if (previousView === 'category') {
        const savedCatY = categoryScrollYRef.current;
        setCurrentView('category');
        window.history.pushState(
          { razoView: 'category', categoryId: activeCategoryRef.current },
          '',
          `#category-${activeCategoryRef.current}`
        );
        requestAnimationFrame(() => {
          window.scrollTo(0, savedCatY);
          syncSmoothScroll(savedCatY);
        });
      } else {
        handleNavigateHome({ restoreScroll: true });
      }
    } else if (currentViewRef.current === 'category') {
      handleNavigateHome({ restoreScroll: true });
    }
  }, [previousView, handleNavigateHome]);

  const showToast = (msg) => {
    setNotification(msg);
    setTimeout(() => {
      setNotification(null);
    }, 3200);
  };

  const handleOpenAdmin = useCallback(() => {
    cancelSmoothScroll();
    setIsAdminRoute(true);
    window.history.pushState({ razoView: 'admin' }, '', `${window.location.pathname}#/admin`);
    window.scrollTo(0, 0);
  }, []);

  const handleExitAdmin = useCallback(() => {
    const basePath = window.location.pathname.replace(/\/admin\/?$/i, '') || '/';
    setIsAdminRoute(false);
    setCurrentView('home');
    window.history.pushState({ razoView: 'home' }, '', basePath);
    refreshCatalog();
    requestAnimationFrame(() => {
      window.scrollTo(0, 0);
      syncSmoothScroll(0);
    });
  }, [refreshCatalog]);

  if (isAdminRoute) {
    return <AdminPanel onBackToSite={handleExitAdmin} />;
  }

  return (
    <div id="razo-home" className="min-h-screen bg-[#120719] text-[#F6F1E8] selection:bg-[#E5C99B] selection:text-[#120719] razo-site">

      {/* Toast Alert Notification */}
      {notification && (
        <div id="razo-toast-notification" className="fixed bottom-6 right-6 z-50 px-5 py-3 rounded-full bg-[#1A0A26]/95 border border-[#E5C99B] text-xs font-semibold uppercase tracking-wider text-[#E5C99B] shadow-2xl backdrop-blur-xl animate-bounce razo-toast-notification toast-alert">
          {notification}
        </div>
      )}

      {/* Standard Luxury Header (Pure Atelier Inquiries & Appointments) */}
      <Header
        currentView={currentView}
        onBack={handleBack}
        onOpenSearch={() => setSearchOpen(true)}
        onOpenConsultation={() => setConsultationModalOpen(true)}
        onNavigateHome={() => handleNavigateHome({ restoreScroll: false })}
        onNavigateToSection={handleNavigateToSection}
        onSelectCategory={handleSelectCategory}
      />

      {/* Main Connected Cinematic Luxury Sections */}
      <main id="razo-main-content" className="razo-main-content">
        {currentView === 'product' && selectedProduct && (
          <ProductDetailPage
            product={selectedProduct}
            onBack={handleBack}
            onBackToHome={() => handleNavigateHome({ restoreScroll: false })}
            onOpenConsultation={() => setConsultationModalOpen(true)}
            onSelectCategory={handleSelectCategory}
          />
        )}

        {currentView === 'category' && (
          <CategoryPage
            initialCategory={activeCategory}
            onBackToHome={() => handleNavigateHome({ restoreScroll: false })}
            onSelectProduct={handleSelectProduct}
            onOpenConsultation={() => setConsultationModalOpen(true)}
          />
        )}

        <div id="razo-home-sections" className={currentView === 'home' ? 'block' : 'hidden'}>
          {/* Unified Cinematic Masterpiece Canvas Experience */}
          <CinematicMasterExperience
            isActive={currentView === 'home'}
            onExploreCollection={() => scrollToElementById('products', { offset: 76, duration: 1.25 })}
            onOpenConsultation={() => setConsultationModalOpen(true)}
            onSelectProduct={handleSelectProduct}
          />

          {/* 2. Category Grid */}
          <CategoryGrid
            onSelectCategory={handleSelectCategory}
            onSelectProduct={handleSelectProduct}
          />

          {/* 2.5 A Journey of Craftsmanship Banner */}
          <CraftsmanshipJourneyBanner
            onExploreCollections={() => scrollToElementById('products', { offset: 76, duration: 1.25 })}
          />

          {/* 3. Top Selling Collections Carousel */}
          <ProductGrid
            onSelectProduct={handleSelectProduct}
            onOpenConsultation={() => setConsultationModalOpen(true)}
            onExploreAll={() => handleSelectCategory('rings')}
          />

          {/* 4. Bespoke Atelier & Custom Gemstone Section */}
          <BespokeSection
            onOpenConsultation={() => setConsultationModalOpen(true)}
          />

          {/* 5. Our Promise Section */}
          <OurPromiseSection />

          {/* 6. Brand Story & Founder Legacy */}
          <AboutSection
            onOpenConsultation={() => setConsultationModalOpen(true)}
          />

          {/* 7. Contact & Private Viewing Appointment */}
          <ContactSection />
        </div>
      </main>

      {/* Standard Luxury Footer */}
      <Footer
        currentView={currentView}
        onOpenConsultation={() => setConsultationModalOpen(true)}
        onNavigateToSection={handleNavigateToSection}
        onSelectCategory={handleSelectCategory}
        onOpenAdmin={handleOpenAdmin}
      />

      {/* Interactive Modals */}
      <BespokeModal
        isOpen={consultationModalOpen}
        onClose={() => setConsultationModalOpen(false)}
      />

      <SearchModal
        isOpen={searchOpen}
        onClose={() => setSearchOpen(false)}
        onSelectProduct={(prod) => {
          handleSelectProduct(prod);
          setSearchOpen(false);
        }}
      />

    </div>
  );
}
