import React, { useState, useEffect } from 'react';
import { Menu, X, Search } from 'lucide-react';
import { assetUrl } from '../utils/assetUrl';
import { smoothScrollToY, useScrollLock } from '../utils/scroll';

export default function Header({
  onOpenSearch,
  onOpenConsultation,
  onNavigateHome,
  onNavigateToSection,
  onSelectCategory,
  currentView = 'home'
}) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useScrollLock(mobileMenuOpen);

  useEffect(() => {
    let rafId = null;
    const handleScroll = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const isPast = window.scrollY > 40;
        setScrolled((prev) => (prev !== isPast ? isPast : prev));
      });
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    if (!mobileMenuOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') setMobileMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [mobileMenuOpen]);

  // Close mobile drawer when switching views
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [currentView]);

  const navLinks = [
    { label: "Home", sectionId: "razo-hero" },
    { label: "Rings", categoryId: "rings" },
    { label: "Necklaces", categoryId: "necklaces" },
    { label: "Earrings & Bangles", categoryId: "earrings" },
    { label: "Kerala Mookuthi", categoryId: "bridal" },
    { label: "Bespoke Atelier", sectionId: "razo-craftsmanship" },
    { label: "Our Story", sectionId: "razo-our-story" },
    { label: "Our Promise", sectionId: "promise" },
    { label: "Contact", sectionId: "razo-contact" }
  ];

  const handleMobileNavClick = (e, item) => {
    e.preventDefault();
    setMobileMenuOpen(false);

    if (item.categoryId && onSelectCategory) {
      onSelectCategory(item.categoryId);
    } else if (item.sectionId === 'razo-hero') {
      onNavigateHome?.();
      smoothScrollToY(0);
    } else if (item.sectionId && onNavigateToSection) {
      onNavigateToSection(item.sectionId);
    }
  };

  const isHomeTop = currentView === 'home' && !scrolled;

  return (
    <header
      id="razo-header"
      className={`${
        currentView === 'home' ? 'fixed top-0 left-0 right-0 lg:sticky' : 'sticky top-0'
      } z-50 w-full transition-colors duration-300 site-header ${
        isHomeTop
          ? 'bg-transparent border-b border-transparent lg:backdrop-blur-md lg:bg-[#120719]/20 lg:border-[#E5C99B]/20'
          : scrolled
            ? 'backdrop-blur-md bg-[#120719]/85 border-b border-[#E5C99B]/25 shadow-[0_8px_30px_rgba(0,0,0,0.45)]'
            : 'backdrop-blur-md bg-[#120719]/20 border-b border-[#E5C99B]/20'
      }`}
    >

      {/* Main Navigation Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 site-header-inner">
        <div className="flex items-center justify-between h-16 sm:h-20 site-header-row">

          {/* Left: Mobile Menu Trigger & Logo */}
          <div className="flex items-center gap-3 sm:gap-4 site-header-left">
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="lg:hidden text-[#F6F1E8]/90 hover:text-[#E5C99B] p-1.5 -ml-1.5 transition-colors mobile-menu-toggle cursor-pointer"
              aria-label="Toggle menu"
              aria-expanded={mobileMenuOpen}
            >
              {mobileMenuOpen ? <X className="w-6 h-6" strokeWidth={1.5} /> : <Menu className="w-6 h-6" strokeWidth={1.5} />}
            </button>

            <a
              href="/"
              onClick={(e) => {
                e.preventDefault();
                setMobileMenuOpen(false);
                if (onNavigateHome) {
                  onNavigateHome();
                }
                smoothScrollToY(0);
                if (window.location.hash) {
                  window.history.replaceState(window.history.state, '', window.location.pathname);
                }
              }}
              className="flex items-center group site-logo cursor-pointer py-1"
              aria-label="RAZO DIAMONDS Home"
            >
              <img
                src={assetUrl('/assets/razo_logo_transparent.webp')}
                alt="RAZO DIAMONDS"
                width={642}
                height={404}
                fetchpriority="high"
                decoding="async"
                className="h-9 sm:h-12 w-auto object-contain transition-transform duration-300 group-hover:scale-105 site-logo-image drop-shadow-[0_2px_12px_rgba(229,201,155,0.2)]"
              />
            </a>
          </div>

          {/* Right: Actions (Search) */}
          <div className="flex items-center gap-3 sm:gap-4 site-header-actions">
            <span className="lg:hidden w-[1px] h-6 bg-[#E5C99B]/25" aria-hidden="true" />
            <button
              onClick={onOpenSearch}
              className="p-2 text-[#F6F1E8]/85 hover:text-[#E5C99B] transition-colors site-search-btn cursor-pointer"
              title="Search Creations"
              aria-label="Search Creations"
            >
              <Search className="w-5 h-5 sm:w-4 sm:h-4" strokeWidth={1.5} />
            </button>
          </div>

        </div>
      </div>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div
          id="razo-mobile-menu"
          className="lg:hidden bg-[#1A0A26]/98 backdrop-blur-xl border-b border-[#E5C99B]/25 px-6 py-6 space-y-4 max-h-[calc(100vh-5rem)] overflow-y-auto overscroll-contain animate-fade-in site-mobile-menu mobile-drawer"
        >
          <div className="flex flex-col gap-3 mobile-nav-list">
            {navLinks.map((item, idx) => (
              <a
                key={idx}
                href={item.sectionId ? `#${item.sectionId}` : `#category-${item.categoryId}`}
                onClick={(e) => handleMobileNavClick(e, item)}
                className="text-sm font-sans uppercase tracking-[0.2em] text-[#F6F1E8] hover:text-[#E5C99B] py-2 border-b border-[#E5C99B]/10 mobile-nav-link"
              >
                {item.label}
              </a>
            ))}
          </div>

          <div className="pt-2 mobile-cta-wrapper">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenConsultation();
              }}
              className="w-full py-3 rounded-full bg-[#E5C99B] text-[#120719] text-xs font-bold uppercase tracking-widest text-center shadow-lg mobile-cta-button cursor-pointer"
            >
              Book Private Appointment
            </button>
          </div>
        </div>
      )}

    </header>
  );
}
