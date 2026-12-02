import React, { useRef } from 'react';
import { useRevealOnScroll } from '../utils/scroll';

export default function OurPromiseSection() {
  const sectionRef = useRef(null);
  useRevealOnScroll(sectionRef);
  const promises = [
    {
      id: "warranty",
      title: "Lifetime repair warranty",
      subtitle: "Complimentary ultrasonic spa cleaning & prong maintenance",
      icon: (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#E5C99B]" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M24 10 L30 18 L24 26 L18 18 Z" />
          <path d="M14 18 L34 18" />
          <path d="M18 10 L30 10" />
          <path d="M24 6 L24 10" />
          <path d="M12 28 C12 34 18 38 24 38 C30 38 36 34 36 28" />
          <path d="M8 26 C10 32 16 38 24 40 C32 38 38 32 40 26" />
        </svg>
      )
    },
    {
      id: "hallmark",
      title: "BIS Hallmark, IGI, GIA",
      subtitle: "100% Certified natural diamonds with laser inscribed girdle",
      icon: (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#E5C99B]" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4">
          <polygon points="24,10 38,36 10,36" />
          <polygon points="24,18 32,33 16,33" />
        </svg>
      )
    },
    {
      id: "cashback",
      title: "90% Value on cash back",
      subtitle: "Guaranteed cash return on certified diamonds",
      icon: (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#E5C99B]" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4">
          <circle cx="28" cy="18" r="8" />
          <path d="M26 15 L30 15 M28 15 L28 21 M26 18 L30 18" />
          <path d="M10 30 C16 30 20 28 26 28 C32 28 36 30 40 32" />
          <path d="M10 36 C18 36 24 34 30 34" />
        </svg>
      )
    },
    {
      id: "shipping",
      title: "Free shipping",
      subtitle: "Every order ships fully insured at zero additional cost",
      icon: (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#E5C99B]" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4">
          <rect x="8" y="16" width="20" height="14" rx="2" />
          <path d="M28 22 L36 22 L40 26 L40 30 L28 30 Z" />
          <circle cx="16" cy="33" r="3" />
          <circle cx="34" cy="33" r="3" />
        </svg>
      )
    },
    {
      id: "natural",
      title: "Natural diamonds only",
      subtitle: "100% Conflict-free Kimberley Process certified gemstones",
      icon: (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#E5C99B]" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M24 12 L34 22 L24 36 L14 22 Z" />
          <path d="M18 22 L30 22" />
          <path d="M24 8 L24 11" />
          <path d="M12 14 L14 16" />
          <path d="M36 14 L34 16" />
        </svg>
      )
    },
    {
      id: "exchange",
      title: "95% Value on exchange",
      subtitle: "Lifetime upgrade and trade-in policy",
      icon: (
        <svg className="w-7 h-7 sm:w-8 sm:h-8 text-[#E5C99B]" viewBox="0 0 48 48" fill="none" stroke="currentColor" strokeWidth="1.4">
          <path d="M24 16 L29 22 L24 30 L19 22 Z" />
          <path d="M12 24 C12 17.37 17.37 12 24 12 C28 12 31.5 14 33.5 17" />
          <path d="M32 13 L34 18 L29 18" />
          <path d="M36 24 C36 30.63 30.63 36 24 36 C20 36 16.5 34 14.5 31" />
          <path d="M16 35 L14 30 L19 30" />
        </svg>
      )
    }
  ];

  return (
    <section
      ref={sectionRef}
      id="promise"
      aria-label="Our Promise"
      className="relative py-20 sm:py-28 bg-[#0D0315] text-[#F6F1E8] overflow-hidden border-b border-[#E5C99B]/15 scroll-mt-20 promise-section"
    >
      {/* Ambient Velvet Lighting Overlay */}
      <div
        className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2D0D3F] via-[#0D0315] to-[#0A020F]"
        aria-hidden="true"
      />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 promise-container">

        {/* Section Header matching RAZO Royal Plum & Gold Theme */}
        <div className="text-center max-w-2xl mx-auto mb-12 sm:mb-16 reveal-fade-up promise-header">
          <span className="text-[10px] sm:text-xs font-sans uppercase tracking-[0.28em] text-[#E5C99B]/90 block mb-2 font-medium promise-eyebrow">
            Uncompromising Trust & Assurance
          </span>
          <h2 className="font-cinzel text-2xl sm:text-4xl lg:text-5xl text-[#F6F1E8] font-normal uppercase tracking-[0.06em] mb-3 promise-title">
            Our Promise
          </h2>
          <p className="font-editorial italic text-xs sm:text-sm text-[#E5C99B]/75 leading-relaxed promise-subtitle">
            Every creation is backed by certified authenticity, transparent valuation, and lifelong atelier care.
          </p>
          <div className="w-12 h-[1px] bg-[#E5C99B]/60 mx-auto mt-5 promise-divider" />
        </div>

        {/* Single-Row 6-Column Luxury Promise Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-y-10 gap-x-6 reveal-stagger promise-grid">
          {promises.map((item) => (
            <div
              key={item.id}
              className="group flex flex-col items-center text-center cursor-default promise-card promise-item"
            >
              <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-full bg-[#1A0A26] border border-[#E5C99B]/30 flex items-center justify-center mb-4 group-hover:scale-105 group-hover:border-[#E5C99B] group-hover:bg-[#220D31] shadow-[0_0_24px_rgba(229,201,155,0.08)] transition-all duration-300 promise-icon-badge">
                {item.icon}
              </div>

              <h3 className="font-cinzel text-xs sm:text-[13px] font-semibold uppercase tracking-[0.12em] text-[#F6F1E8] mb-2 group-hover:text-[#E5C99B] transition-colors leading-snug promise-card-title">
                {item.title}
              </h3>

              <p className="text-[11px] sm:text-xs text-[#F6F1E8]/65 font-sans leading-relaxed max-w-[180px] promise-card-subtitle">
                {item.subtitle}
              </p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
