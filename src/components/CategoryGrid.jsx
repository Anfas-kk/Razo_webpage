import React, { useRef } from 'react';
import { PRODUCTS } from '../data/products';
import { assetUrl } from '../utils/assetUrl';
import { useRevealOnScroll } from '../utils/scroll';

export default function CategoryGrid({ onSelectCategory, onSelectProduct }) {
  const sectionRef = useRef(null);
  useRevealOnScroll(sectionRef);
  const categories = [
    {
      id: "rings",
      title: "RINGS",
      image: assetUrl("/assets/products/category_rings_hd.webp"),
      product: PRODUCTS[0]
    },
    {
      id: "earrings",
      title: "EARRINGS",
      image: assetUrl("/assets/products/category_earrings_hd.webp"),
      product: PRODUCTS[10]
    },
    {
      id: "necklaces",
      title: "NECKLACES",
      image: assetUrl("/assets/products/category_necklaces_hd.webp"),
      product: PRODUCTS[5]
    },
    {
      id: "bracelets",
      title: "BRACELETS",
      image: assetUrl("/assets/products/category_bracelets_hd.webp"),
      product: PRODUCTS[11]
    },
    {
      id: "bridal",
      title: "BRIDAL",
      image: assetUrl("/assets/products/category_bridal_hd.webp"),
      product: PRODUCTS[3]
    }
  ];

  return (
    <section
      ref={sectionRef}
      id="razo-collections"
      aria-label="Our Collections"
      className="relative py-20 sm:py-28 bg-[#0D0315] text-[#F6F1E8] overflow-hidden border-b border-[#E5C99B]/15 scroll-mt-20 collections-section"
    >
      {/* Ambient Velvet Lighting Overlay */}
      <div
        id="razo-collections-ambient"
        className="absolute inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2D0D3F] via-[#0D0315] to-[#0A020F] collections-ambient"
      />

      <div
        id="razo-collections-container"
        className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 collections-container"
      >

        {/* Section Header: Left-aligned with luxury Roman typography, preserving exact original text */}
        <div
          id="razo-collections-header"
          className="mb-10 sm:mb-14 text-left max-w-3xl reveal-fade-up collections-header"
        >
          <span
            id="razo-collections-eyebrow"
            className="text-[10px] sm:text-xs font-sans uppercase tracking-[0.28em] text-[#E5C99B]/90 block mb-2 font-medium collections-eyebrow"
          >
            Signature Jewellery
          </span>
          <h2
            id="razo-collections-title"
            className="font-cinzel text-2xl sm:text-4xl lg:text-5xl text-[#F6F1E8] font-normal uppercase tracking-[0.06em] mb-2 leading-tight collections-title"
          >
            Explore by Category
          </h2>
          <p
            id="razo-collections-subtitle"
            className="font-editorial italic text-xs sm:text-sm text-[#E5C99B]/75 max-w-xl leading-relaxed collections-subtitle"
          >
            Every piece is designed with minimal gold weight, allowing the natural brilliance of each stone to take center stage.
          </p>
        </div>

        {/* 5-Column Luxury Tall Cards matching reference image */}
        <div
          id="razo-collections-grid"
          className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4 lg:gap-5 reveal-stagger collections-grid"
        >
          {categories.map((cat) => (
            <div
              key={cat.id}
              id={`razo-category-${cat.id}`}
              onClick={() => {
                if (onSelectCategory) {
                  onSelectCategory(cat.id);
                } else {
                  onSelectProduct?.(cat.product);
                }
              }}
              className="group relative overflow-hidden bg-[#14061F]/90 border border-[#E5C99B]/20 hover:border-[#E5C99B]/65 transition-all duration-500 cursor-pointer flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.5)] hover:-translate-y-1.5 hover:shadow-[0_12px_35px_rgba(229,201,155,0.12)] rounded-sm collection-item"
            >
              {/* Top/Middle: Jewelry Photography on Plum Velvet */}
              <div
                id={`razo-category-media-${cat.id}`}
                className="aspect-[3/4] sm:aspect-[2/3] w-full overflow-hidden bg-[#0D0315] relative collection-media"
              >
                <img
                  src={cat.image}
                  alt={cat.title}
                  width={848}
                  height={1264}
                  className="w-full h-full object-cover object-center scale-[0.92] group-hover:scale-100 transition-transform duration-700"
                  loading="lazy"
                  decoding="async"
                />
                {/* Seamless vignettes blending into card base */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#14061F] via-[#14061F]/20 to-transparent opacity-90 pointer-events-none" />
                <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#14061F]/60 to-transparent pointer-events-none" />
              </div>

              {/* Bottom: Centered Category Title and Explore link */}
              <div
                id={`razo-category-content-${cat.id}`}
                className="py-4 sm:py-5 px-3 flex flex-col items-center justify-center text-center bg-[#14061F] collection-content"
              >
                <h3
                  id={`razo-category-title-${cat.id}`}
                  className="font-cinzel text-xs sm:text-sm font-semibold tracking-[0.22em] text-[#F6F1E8] group-hover:text-[#E5C99B] uppercase transition-colors mb-1.5 collection-title"
                >
                  {cat.title}
                </h3>
                <span
                  id={`razo-category-explore-${cat.id}`}
                  className="font-editorial italic text-xs text-[#E5C99B]/80 group-hover:text-[#E5C99B] inline-flex items-center gap-1.5 transition-colors collection-explore"
                >
                  Explore <span className="text-[10px] font-sans transition-transform duration-300 group-hover:translate-x-1">→</span>
                </span>
              </div>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
}
