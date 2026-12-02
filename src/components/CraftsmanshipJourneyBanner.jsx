import React, { useRef } from 'react';
import { assetUrl } from '../utils/assetUrl';
import { useRevealOnScroll } from '../utils/scroll';

export default function CraftsmanshipJourneyBanner({ onExploreCollections }) {
  const sectionRef = useRef(null);
  useRevealOnScroll(sectionRef);
  const handleScrollToProducts = (e) => {
    e.preventDefault();
    if (onExploreCollections) {
      onExploreCollections();
    } else {
      const el = document.getElementById('products');
      el?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <section
      ref={sectionRef}
      id="razo-craftsmanship-journey"
      aria-label="A Journey of Craftsmanship"
      className="relative w-full min-h-[520px] sm:min-h-[580px] lg:min-h-[640px] flex items-center overflow-hidden bg-[#0F0514] scroll-mt-20 craftsmanship-journey-section"
    >
      {/* Background Media Container */}
      <div
        id="razo-craftsmanship-media"
        className="absolute inset-0 z-0 overflow-hidden craftsmanship-media"
      >
        <img
          id="razo-craftsmanship-img"
          src={assetUrl('/assets/craftsmanship_journey_banner_clean.webp')}
          srcSet={`${assetUrl('/assets/craftsmanship_journey_banner_1024.webp')} 1024w, ${assetUrl('/assets/craftsmanship_journey_banner_clean.webp')} 1920w`}
          sizes="100vw"
          width={1920}
          height={1080}
          alt="Master artisans inspecting magnificent brilliant-cut diamond"
          className="w-full h-full object-cover object-right sm:object-center scale-[0.92] sm:scale-[0.94] transition-transform duration-700 craftsmanship-image"
          loading="lazy"
          decoding="async"
        />

        {/* Cinematic Vignette & Gradient Overlays for optimal typography legibility and seamless side blending */}
        <div
          id="razo-craftsmanship-gradient-left"
          className="absolute inset-y-0 left-0 w-full sm:w-4/5 lg:w-3/5 bg-gradient-to-r from-[#0F0514] via-[#0F0514]/85 to-transparent pointer-events-none craftsmanship-gradient-left"
        />
        <div
          id="razo-craftsmanship-gradient-right"
          className="absolute inset-y-0 right-0 w-36 sm:w-64 lg:w-96 bg-gradient-to-l from-[#0F0514] via-[#0F0514]/85 to-transparent pointer-events-none craftsmanship-gradient-right"
        />
        <div
          id="razo-craftsmanship-vignette-bottom"
          className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#0F0514] to-transparent pointer-events-none craftsmanship-vignette-bottom"
        />
        <div
          id="razo-craftsmanship-vignette-top"
          className="absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#0F0514] to-transparent pointer-events-none craftsmanship-vignette-top"
        />
      </div>

      {/* Foreground Content Container */}
      <div
        id="razo-craftsmanship-container"
        className="relative z-10 mx-auto w-full max-w-7xl px-6 sm:px-10 lg:px-16 py-16 sm:py-20 lg:py-24 craftsmanship-container"
      >
        <div
          id="razo-craftsmanship-content"
          className="max-w-xl lg:max-w-2xl flex flex-col items-start gap-4 sm:gap-6 text-left reveal-fade-up craftsmanship-copy-container"
        >
          {/* Eyebrow with decorative line */}
          <div
            id="razo-craftsmanship-eyebrow-wrapper"
            className="flex items-center gap-3.5 craftsmanship-eyebrow-wrapper"
          >
            <span
              id="razo-craftsmanship-eyebrow"
              className="text-xs sm:text-[13px] font-sans uppercase tracking-[0.28em] text-[#E5C99B]/90 font-medium craftsmanship-eyebrow"
            >
              The Art Behind the Brilliance
            </span>
            <span
              id="razo-craftsmanship-eyebrow-line"
              className="w-10 sm:w-14 h-px bg-[#E5C99B]/60 craftsmanship-eyebrow-divider"
              aria-hidden="true"
            />
          </div>

          {/* Main Headline */}
          <h2
            id="razo-craftsmanship-title"
            className="font-cinzel text-3xl sm:text-5xl lg:text-6xl font-light text-[#F6F1E8] uppercase tracking-[0.06em] leading-[1.12] craftsmanship-title"
          >
            A Journey of<br />Craftsmanship.
          </h2>

          {/* Subtitle */}
          <p
            id="razo-craftsmanship-subtitle"
            className="font-editorial italic text-base sm:text-xl text-[#E5C99B]/85 font-normal max-w-md leading-relaxed craftsmanship-subtitle"
          >
            From a vision to a timeless treasure.
          </p>

          {/* CTA Link - Replace 'WATCH THE STORY' with 'OUR COLLECTIONS' & linking to #products */}
          <div
            id="razo-craftsmanship-cta-wrapper"
            className="pt-3 sm:pt-4 craftsmanship-cta-wrapper"
          >
            <a
              id="razo-craftsmanship-cta"
              href="#products"
              onClick={handleScrollToProducts}
              className="group inline-flex items-center gap-3.5 text-xs sm:text-sm font-sans uppercase tracking-[0.24em] text-[#F6F1E8] hover:text-[#E5C99B] transition-colors duration-300 craftsmanship-cta-link"
              aria-label="View our diamond collections"
            >
              <span
                id="razo-craftsmanship-cta-label"
                className="border-b border-[#E5C99B]/60 pb-1 group-hover:border-[#E5C99B] transition-colors craftsmanship-cta-label"
              >
                Our Collections
              </span>
              <span
                id="razo-craftsmanship-cta-badge"
                className="w-7 h-7 sm:w-8 sm:h-8 rounded-full border border-[#E5C99B]/70 flex items-center justify-center text-[#E5C99B] group-hover:border-[#E5C99B] group-hover:bg-[#E5C99B]/10 transition-all duration-300 shadow-[0_0_12px_rgba(229,201,155,0.2)] craftsmanship-cta-badge"
              >
                <svg
                  id="razo-craftsmanship-cta-icon"
                  className="w-3 h-3 sm:w-3.5 sm:h-3.5 fill-current ml-0.5 craftsmanship-cta-icon"
                  viewBox="0 0 24 24"
                >
                  <path d="M8 5v14l11-7z" />
                </svg>
              </span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
