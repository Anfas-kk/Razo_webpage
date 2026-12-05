import React, { useState, useMemo, useEffect, useRef } from 'react';
import { ArrowLeft, ChevronDown } from 'lucide-react';
import { PRODUCTS } from '../data/products';
import { smoothScrollToY, useRevealOnScroll } from '../utils/scroll';

export default function CategoryPage({
  initialCategory = "rings",
  onBackToHome,
  onSelectProduct,
  onOpenConsultation
}) {
  const [activeCategory, setActiveCategory] = useState(initialCategory);
  const [sortBy, setSortBy] = useState("featured");
  const [sortDropdownOpen, setSortDropdownOpen] = useState(false);
  const pageRef = useRef(null);

  useRevealOnScroll(pageRef);

  useEffect(() => {
    setActiveCategory(initialCategory);
  }, [initialCategory]);

  const categories = [
    {
      id: "rings",
      label: "Rings",
      title: "RINGS",
      tagline: "Made to hold a moment."
    },
    {
      id: "earrings",
      label: "Earrings",
      title: "EARRINGS",
      tagline: "Elegance that frames every glance."
    },
    {
      id: "necklaces",
      label: "Necklaces",
      title: "NECKLACES",
      tagline: "Cascading light from morning to night."
    },
    {
      id: "bracelets",
      label: "Bracelets",
      title: "BRACELETS",
      tagline: "A timeless rhythm around your wrist."
    },
    {
      id: "bridal",
      label: "Bridal",
      title: "BRIDAL",
      tagline: "Crafted for a lifetime of devotion."
    }
  ];

  const currentCategoryInfo = useMemo(() => {
    return categories.find(c => c.id === activeCategory) || categories[0];
  }, [activeCategory]);

  // Filter products by category
  const filteredProducts = useMemo(() => {
    let prods = [];
    if (activeCategory === "rings") {
      prods = PRODUCTS.filter(p => p.category === "rings");
    } else if (activeCategory === "necklaces") {
      prods = PRODUCTS.filter(p => p.category === "necklaces");
    } else if (activeCategory === "earrings") {
      prods = PRODUCTS.filter(p => p.category === "earrings" && p.id.includes("ear"));
    } else if (activeCategory === "bracelets") {
      prods = PRODUCTS.filter(p => p.category === "earrings" && p.id.includes("bangle"));
    } else if (activeCategory === "bridal") {
      prods = PRODUCTS.filter(p => p.category === "mookuthi" || p.id.includes("suite"));
    } else {
      prods = PRODUCTS;
    }

    if (sortBy === "price-low") {
      return [...prods].sort((a, b) => {
        const pA = parseInt(a.price.replace(/[^\d]/g, ''), 10) || 0;
        const pB = parseInt(b.price.replace(/[^\d]/g, ''), 10) || 0;
        return pA - pB;
      });
    }
    if (sortBy === "price-high") {
      return [...prods].sort((a, b) => {
        const pA = parseInt(a.price.replace(/[^\d]/g, ''), 10) || 0;
        const pB = parseInt(b.price.replace(/[^\d]/g, ''), 10) || 0;
        return pB - pA;
      });
    }
    return prods;
  }, [activeCategory, sortBy]);

  return (
    <div
      ref={pageRef}
      id="razo-category-page"
      className="min-h-screen bg-[#0D0315] text-[#F6F1E8] pt-8 pb-28 px-4 sm:px-6 lg:px-12 selection:bg-[#E5C99B] selection:text-[#0D0315] category-page-view"
    >
      {/* Background Subtle Ambient Lighting */}
      <div
        id="razo-category-ambient-bg"
        className="fixed inset-0 pointer-events-none opacity-40 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2D0D3F] via-[#0D0315] to-[#08020D] z-0 category-ambient-bg"
      />

      <div className="relative z-10 max-w-7xl mx-auto">

        {/* Top Breadcrumb Navigation */}
        <div
          id="razo-category-breadcrumbs"
          className="flex items-center justify-between mb-8 pb-4 border-b border-[#E5C99B]/15 category-breadcrumbs-bar"
        >
          <button
            id="razo-category-back-btn"
            onClick={onBackToHome}
            className="group inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#E5C99B]/80 hover:text-[#E5C99B] transition-colors cursor-pointer category-back-btn"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back</span>
          </button>

          <span
            id="razo-category-crumb-trail"
            className="text-[11px] font-sans uppercase tracking-[0.25em] text-[#F6F1E8]/50 category-crumb-trail"
          >
            Collections / <span className="text-[#E5C99B]">{currentCategoryInfo.label}</span>
          </span>
        </div>

        {/* Two-Column Layout matching Reference Image */}
        <div
          id="razo-category-layout"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start category-layout-grid"
        >

          {/* Left Sidebar: Collections Vertical Navigation */}
          <aside
            id="razo-category-sidebar"
            className="lg:col-span-3 space-y-6 lg:sticky lg:top-28 category-sidebar"
          >
            <div
              id="razo-sidebar-title-wrapper"
              className="pb-3 border-b border-[#E5C99B]/20"
            >
              <h2
                id="razo-sidebar-heading"
                className="font-cinzel text-sm sm:text-base font-bold uppercase tracking-[0.25em] text-[#E5C99B] category-sidebar-heading"
              >
                Collections
              </h2>
            </div>

            <nav
              id="razo-sidebar-nav"
              className="flex flex-row lg:flex-col gap-2 sm:gap-3 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0 category-sidebar-nav"
              aria-label="Category Navigation"
            >
              {categories.map((cat) => {
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    id={`razo-nav-cat-${cat.id}`}
                    onClick={() => {
                      setActiveCategory(cat.id);
                      smoothScrollToY(0, { duration: 0.5 });
                    }}
                    className={`text-left py-2 px-3.5 rounded-lg text-xs sm:text-sm font-sans uppercase tracking-[0.22em] transition-all duration-300 cursor-pointer whitespace-nowrap flex items-center justify-between group category-nav-item ${isActive
                        ? 'text-[#F6F1E8] font-bold border-l-2 lg:border-l-2 border-[#E5C99B] bg-[#1E082E]/70 shadow-sm pl-4'
                        : 'text-[#F6F1E8]/60 hover:text-[#E5C99B] hover:bg-[#1E082E]/30'
                      }`}
                  >
                    <span>{cat.label}</span>
                    {isActive && (
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E5C99B] hidden lg:inline-block shadow-[0_0_8px_#E5C99B]" />
                    )}
                  </button>
                );
              })}
            </nav>
          </aside>

          {/* Right Area: Category Title, Tagline, Sorting & Product Cards */}
          <main
            id="razo-category-main-content"
            className="lg:col-span-9 space-y-8 category-main-content"
          >

            {/* Category Header Row (Title & Tagline on Left, Sort by on Right) */}
            <div
              id="razo-category-header-row"
              className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E5C99B]/15 reveal-fade-up category-header-row"
            >
              <div id="razo-category-title-group" className="space-y-1">
                <h1
                  id="razo-category-headline"
                  className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-light text-[#F6F1E8] uppercase tracking-[0.08em] category-headline"
                >
                  {currentCategoryInfo.title}
                </h1>
                <p
                  id="razo-category-tagline"
                  className="font-editorial italic text-base sm:text-lg text-[#E5C99B]/85 font-normal category-tagline"
                >
                  {currentCategoryInfo.tagline}
                </p>
              </div>

              {/* Sort By Dropdown */}
              <div id="razo-category-sort-wrapper" className="relative">
                <button
                  id="razo-category-sort-btn"
                  onClick={() => setSortDropdownOpen(!sortDropdownOpen)}
                  className="inline-flex items-center gap-2 text-xs font-sans uppercase tracking-[0.2em] text-[#E5C99B]/90 hover:text-[#E5C99B] py-1.5 px-3 rounded-full border border-[#E5C99B]/30 hover:border-[#E5C99B] bg-[#160623]/80 transition-all cursor-pointer category-sort-btn"
                >
                  <span>Sort by: {sortBy === 'price-low' ? 'Price: Low' : sortBy === 'price-high' ? 'Price: High' : 'Featured'}</span>
                  <ChevronDown className="w-3.5 h-3.5" />
                </button>

                {sortDropdownOpen && (
                  <div
                    id="razo-sort-dropdown-menu"
                    className="absolute right-0 mt-2 w-48 rounded-xl bg-[#1A0A26] border border-[#E5C99B]/30 shadow-2xl py-2 z-50 animate-fade-in category-sort-menu"
                  >
                    {[
                      { id: "featured", label: "Featured" },
                      { id: "price-low", label: "Price: Low to High" },
                      { id: "price-high", label: "Price: High to Low" }
                    ].map(opt => (
                      <button
                        key={opt.id}
                        onClick={() => {
                          setSortBy(opt.id);
                          setSortDropdownOpen(false);
                        }}
                        className={`w-full text-left px-4 py-2 text-xs uppercase tracking-wider font-sans transition-colors ${sortBy === opt.id ? 'text-[#E5C99B] bg-[#2A0E3D]' : 'text-[#F6F1E8]/70 hover:text-[#E5C99B] hover:bg-[#2A0E3D]/50'
                          }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Product Cards Grid: 2-Column on Mobile, 3-Column on Desktop */}
            <div
              id="razo-category-products-grid"
              className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-6 category-products-grid"
            >
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  id={`razo-product-card-${product.id}`}
                  onClick={() => onSelectProduct?.(product)}
                  className="group relative overflow-hidden bg-[#14061F]/90 border border-[#E5C99B]/20 hover:border-[#E5C99B]/70 transition-all duration-500 cursor-pointer flex flex-col justify-between shadow-[0_8px_30px_rgba(0,0,0,0.5)] hover:-translate-y-1.5 hover:shadow-[0_12px_35px_rgba(229,201,155,0.15)] rounded-sm category-product-card"
                >
                  {/* Visual Container on Velvet */}
                  <div
                    id={`razo-card-media-${product.id}`}
                    className="aspect-square w-full overflow-hidden bg-[#0D0315] relative category-card-media"
                  >
                    <img
                      src={product.image}
                      alt={product.name}
                      width={1200}
                      height={1200}
                      className="w-full h-full object-cover object-center scale-[0.92] group-hover:scale-100 transition-transform duration-700"
                      loading="lazy"
                      decoding="async"
                    />

                    {/* Vignette overlays */}
                    <div className="absolute inset-0 bg-gradient-to-t from-[#14061F] via-transparent to-transparent opacity-85 pointer-events-none" />
                    <div className="absolute inset-x-0 top-0 h-14 bg-gradient-to-b from-[#14061F]/60 to-transparent pointer-events-none" />

                    {/* Tag Badge */}
                    {product.tag && (
                      <div className="absolute top-2 left-2 sm:top-3 sm:left-3 px-2 sm:px-2.5 py-0.5 rounded-full bg-[#0D0315]/80 border border-[#E5C99B]/30 text-[7px] sm:text-[9px] uppercase tracking-[0.12em] sm:tracking-[0.2em] text-[#E5C99B] max-w-[calc(100%-1rem)] truncate">
                        {product.tag}
                      </div>
                    )}
                  </div>

                  {/* Card Bottom Area: Matching "The Solitaire ♡" minimal styling from image */}
                  <div
                    id={`razo-card-content-${product.id}`}
                    className="p-2.5 sm:p-5 flex-1 flex flex-col justify-between gap-2 sm:gap-3 bg-[#14061F] category-card-content"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <h3
                        id={`razo-card-title-${product.id}`}
                        className="font-cinzel text-[11px] sm:text-sm font-medium tracking-[0.06em] sm:tracking-[0.15em] text-[#F6F1E8] group-hover:text-[#E5C99B] transition-colors line-clamp-2 sm:line-clamp-1 leading-snug category-card-title"
                        title={product.name}
                      >
                        {product.name}
                      </h3>
                    </div>

                    <div className="flex items-center justify-between gap-1.5 flex-wrap pt-2 border-t border-[#E5C99B]/10 text-[11px] sm:text-xs font-sans">
                      <span className="font-semibold text-[#E5C99B] tracking-normal sm:tracking-wider whitespace-nowrap">
                        {product.price}
                      </span>
                      <span className="text-[8px] sm:text-[10px] uppercase tracking-[0.08em] sm:tracking-[0.2em] text-[#F6F1E8]/55 group-hover:text-[#E5C99B] transition-colors font-medium whitespace-nowrap">
                        View Details →
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Empty fallback */}
            {filteredProducts.length === 0 && (
              <div className="py-20 text-center space-y-4">
                <p className="font-cinzel text-lg text-[#E5C99B]">Creations In Atelier Assembly</p>
                <p className="text-xs text-[#F6F1E8]/60 font-sans">
                  Custom commissions available directly via private viewing consultation.
                </p>
                <button
                  onClick={onOpenConsultation}
                  className="px-6 py-2.5 rounded-full bg-[#E5C99B] text-[#0D0315] text-xs font-bold uppercase tracking-widest"
                >
                  Book Private Viewing
                </button>
              </div>
            )}

          </main>

        </div>

      </div>
    </div>
  );
}
