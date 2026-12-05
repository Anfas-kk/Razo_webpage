import React, { useState, useEffect } from 'react';
import { ArrowRight, ArrowUp } from 'lucide-react';
import { BRAND_INFO } from '../data/products';
import { assetUrl } from '../utils/assetUrl';
import { smoothScrollToY } from '../utils/scroll';

export default function Footer({
  onOpenConsultation,
  onNavigateToSection,
  onSelectCategory,
  onOpenAdmin,
  currentView
}) {
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterSubscribed, setNewsletterSubscribed] = useState(false);
  const [showScrollTop, setShowScrollTop] = useState(false);

  useEffect(() => {
    let rafId = null;

    const checkScrollPosition = () => {
      if (rafId) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const homeSections = document.getElementById('razo-home-sections');
        const catSection = document.getElementById('razo-collections');
        let nextVisible = false;

        if (homeSections && !homeSections.classList.contains('hidden') && catSection) {
          const rect = catSection.getBoundingClientRect();
          // Hidden in Hero section; appears once Category section enters view and below
          nextVisible = rect.top <= window.innerHeight * 0.75;
        } else {
          nextVisible = window.scrollY > 300;
        }

        setShowScrollTop((prev) => (prev !== nextVisible ? nextVisible : prev));
      });
    };

    checkScrollPosition();
    window.addEventListener('scroll', checkScrollPosition, { passive: true });
    window.addEventListener('resize', checkScrollPosition, { passive: true });

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [currentView]);

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (newsletterEmail) {
      setNewsletterSubscribed(true);
    }
  };

  const scrollToTop = () => {
    smoothScrollToY(0, { duration: 1.4, ease: 'power2.inOut' });
  };

  const handleSectionLink = (e, sectionId) => {
    e.preventDefault();
    onNavigateToSection?.(sectionId);
  };

  const handleCategoryLink = (e, categoryId) => {
    e.preventDefault();
    onSelectCategory?.(categoryId);
  };

  return (
    <>
    <footer id="razo-footer" className="relative bg-[#0B0310] text-[#F6F1E8] border-t border-[#E5C99B]/15 pt-24 pb-14 overflow-hidden site-footer">
      
      {/* Background Subtle Sparkle Glow */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-28 bg-[#E5C99B]/[0.03] blur-3xl pointer-events-none footer-ambient-glow" />

      <div className="max-w-7xl mx-auto px-6 sm:px-10 lg:px-12 relative z-10 footer-container">
        
        {/* Top Tier: Newsletter Subscription Banner */}
        <div className="pb-16 mb-16 border-b border-[#E5C99B]/15 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center footer-newsletter-banner">
          <div className="lg:col-span-6 space-y-2 newsletter-copy-col">
            <span className="text-[10px] uppercase tracking-[0.3em] text-[#E5C99B] block font-medium newsletter-eyebrow">
              Private Correspondence
            </span>
            <h3 className="font-editorial text-3xl sm:text-4xl text-[#F6F1E8] font-light newsletter-title">
              Receive Private Atelier Previews
            </h3>
            <p className="text-xs text-[#F6F1E8]/60 font-sans max-w-md newsletter-subtitle">
              Be the first to view unmounted rare gemstone arrivals, private viewing dates, and bespoke design archives.
            </p>
          </div>

          <div className="lg:col-span-6 newsletter-action-col">
            {newsletterSubscribed ? (
              <div className="p-4 rounded-full bg-[#1A0A26] border border-[#E5C99B]/40 text-xs text-[#E5C99B] text-center newsletter-success-notice">
                Thank you for subscribing. You will receive private previews from our Kozhikode atelier.
              </div>
            ) : (
              <form onSubmit={handleNewsletter} className="flex items-center gap-2 max-w-md ml-auto newsletter-form">
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  className="flex-1 px-5 py-3.5 rounded-full bg-[#120719] border border-[#E5C99B]/30 text-xs text-[#F6F1E8] focus:border-[#E5C99B] focus:outline-none newsletter-input"
                />
                <button
                  type="submit"
                  className="px-6 py-3.5 rounded-full bg-[#E5C99B] text-[#120719] text-xs font-semibold uppercase tracking-wider hover:bg-[#F2DFBE] transition-all flex items-center gap-1.5 newsletter-submit-btn cursor-pointer"
                >
                  <span className="newsletter-btn-text">Subscribe</span>
                  <ArrowRight className="w-3.5 h-3.5 newsletter-btn-icon" />
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Middle Tier: 5 Columns (Brand, Explore, About, Customer Care, Social) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-12 pb-16 border-b border-[#E5C99B]/15 footer-main-grid">
          
          {/* Brand Column (4 Cols) */}
          <div className="lg:col-span-4 space-y-4 footer-brand-col">
            <div className="flex items-center gap-3 footer-brand-header">
              <img 
                src={assetUrl('/assets/razo_logo_transparent.webp')} 
                alt="RAZO DIAMONDS" 
                width={642}
                height={404}
                loading="lazy"
                decoding="async"
                className="h-9 sm:h-11 w-auto object-contain footer-brand-logo drop-shadow-[0_2px_10px_rgba(229,201,155,0.15)]"
              />
            </div>

            <p className="font-editorial italic text-base sm:text-lg text-[#F6F1E8]/85 footer-brand-quote">
              "{BRAND_INFO.tagline}"
            </p>

            <p className="text-xs text-[#F6F1E8]/60 font-sans leading-relaxed max-w-sm footer-brand-desc">
              International diamond jewellery atelier dedicated to minimal weight architecture, 100% conflict-free natural diamonds, and rare gemstone heirlooms.
            </p>

            <div className="text-[11px] text-[#E5C99B]/70 pt-2 font-mono footer-brand-atelier">
              Atelier: 2nd Floor, PK Commercial Complex, Mananchira, Kozhikode
            </div>
          </div>

          {/* Explore Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-3 footer-explore-col">
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C99B] footer-col-heading">
              Explore
            </h4>
            <ul className="space-y-2 text-xs text-[#F6F1E8]/70 font-sans footer-links-list">
              <li className="footer-link-item"><a href="#razo-collections" onClick={(e) => handleSectionLink(e, 'razo-collections')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Collections</a></li>
              <li className="footer-link-item"><a href="#rings" onClick={(e) => handleCategoryLink(e, 'rings')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Rings</a></li>
              <li className="footer-link-item"><a href="#earrings" onClick={(e) => handleCategoryLink(e, 'earrings')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Earrings</a></li>
              <li className="footer-link-item"><a href="#necklaces" onClick={(e) => handleCategoryLink(e, 'necklaces')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Necklaces</a></li>
              <li className="footer-link-item"><a href="#bracelets" onClick={(e) => handleCategoryLink(e, 'bracelets')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Bracelets</a></li>
            </ul>
          </div>

          {/* About Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-3 footer-about-col">
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C99B] footer-col-heading">
              About
            </h4>
            <ul className="space-y-2 text-xs text-[#F6F1E8]/70 font-sans footer-links-list">
              <li className="footer-link-item"><a href="#razo-our-story" onClick={(e) => handleSectionLink(e, 'razo-our-story')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Our Story</a></li>
              <li className="footer-link-item"><a href="#razo-craftsmanship" onClick={(e) => handleSectionLink(e, 'razo-craftsmanship')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Craftsmanship</a></li>
              <li className="footer-link-item"><a href="#promise" onClick={(e) => handleSectionLink(e, 'promise')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Our Promise</a></li>
              <li className="footer-link-item"><a href="#razo-contact" onClick={(e) => handleSectionLink(e, 'razo-contact')} className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Contact</a></li>
              <li className="footer-link-item"><button onClick={onOpenConsultation} className="hover:text-[#E5C99B] transition-colors text-left footer-consultation-btn cursor-pointer">Book Consultation</button></li>
            </ul>
          </div>

          {/* Customer Care Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-3 footer-care-col">
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C99B] footer-col-heading">
              Customer Care
            </h4>
            <ul className="space-y-2 text-xs text-[#F6F1E8]/70 font-sans footer-links-list">
              <li className="footer-link-item"><a href="#promise" onClick={(e) => handleSectionLink(e, 'promise')} className="cursor-pointer hover:text-[#E5C99B] transition-colors footer-link-anchor">Complimentary Shipping</a></li>
              <li className="footer-link-item"><a href="#promise" onClick={(e) => handleSectionLink(e, 'promise')} className="cursor-pointer hover:text-[#E5C99B] transition-colors footer-link-anchor">15-Day Return Policy</a></li>
              <li className="footer-link-item"><a href="#promise" onClick={(e) => handleSectionLink(e, 'promise')} className="cursor-pointer hover:text-[#E5C99B] transition-colors footer-link-anchor">Jewellery Care Spa</a></li>
              <li className="footer-link-item"><a href="#promise" onClick={(e) => handleSectionLink(e, 'promise')} className="cursor-pointer hover:text-[#E5C99B] transition-colors footer-link-anchor">Lifetime Buyback & 95% Exchange</a></li>
              <li className="footer-link-item"><a href="#promise" onClick={(e) => handleSectionLink(e, 'promise')} className="cursor-pointer hover:text-[#E5C99B] transition-colors footer-link-anchor">BIS Hallmark & IGI FAQs</a></li>
            </ul>
          </div>

          {/* Social Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-4 footer-social-col">
            <h4 className="font-sans text-[11px] font-semibold uppercase tracking-[0.25em] text-[#E5C99B] footer-col-heading">
              Social
            </h4>
            <ul className="space-y-2 text-xs text-[#F6F1E8]/70 font-sans footer-links-list">
              <li className="footer-link-item"><a href="https://instagram.com" target="_blank" rel="noreferrer" className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Instagram</a></li>
              <li className="footer-link-item"><a href="https://linkedin.com" target="_blank" rel="noreferrer" className="hover:text-[#E5C99B] transition-colors footer-link-anchor">LinkedIn</a></li>
              <li className="footer-link-item"><a href="https://facebook.com" target="_blank" rel="noreferrer" className="hover:text-[#E5C99B] transition-colors footer-link-anchor">Facebook</a></li>
            </ul>
          </div>

        </div>

        {/* Bottom Tier: Copyright & Legal */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between text-[11px] text-[#F6F1E8]/50 gap-4 footer-bottom-bar">
          <p className="footer-copyright-text">
            © {new Date().getFullYear()} RAZO DIAMONDS LLP. Directed by {BRAND_INFO.founder}. All Rights Reserved.
          </p>

          <div className="flex items-center gap-6 footer-legal-links">
            <span className="hover:text-[#E5C99B] cursor-pointer footer-legal-link">Privacy Policy</span>
            <span className="hover:text-[#E5C99B] cursor-pointer footer-legal-link">Terms of Service</span>
            <span className="hover:text-[#E5C99B] cursor-pointer footer-legal-link">Certification Verification</span>
            {onOpenAdmin && (
              <button
                type="button"
                onClick={onOpenAdmin}
                className="hover:text-[#E5C99B] transition-colors cursor-pointer footer-legal-link"
              >
                Admin Portal
              </button>
            )}
          </div>
        </div>

      </div>
    </footer>

    {/* Floating Scroll-to-Top Button (Bottom Right, hidden in Hero section) */}
    {showScrollTop && (
      <button
        onClick={scrollToTop}
        aria-label="Return to Top"
        title="Return to Top"
        className="fixed bottom-6 right-6 z-40 w-11 h-11 rounded-full bg-[#1A0A26]/90 backdrop-blur-md border border-[#E5C99B]/40 flex items-center justify-center text-[#E5C99B] hover:border-[#E5C99B] hover:bg-[#E5C99B] hover:text-[#120719] shadow-[0_8px_30px_rgba(0,0,0,0.6)] transition-all duration-300 cursor-pointer footer-scroll-top-btn"
      >
        <ArrowUp className="w-4 h-4 footer-scroll-top-icon" />
      </button>
    )}
    </>
  );
}
