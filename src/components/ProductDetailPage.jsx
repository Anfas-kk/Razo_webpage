import React, { useState, useMemo, useEffect } from 'react';
import { 
  Truck, 
  Gift, 
  ShieldCheck, 
  ChevronDown, 
  ChevronUp, 
  Check, 
  ArrowLeft,
  Sparkles
} from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';

export default function ProductDetailPage({ 
  product, 
  onBack, 
  onBackToHome,
  onOpenConsultation,
  onSelectCategory 
}) {
  const { categories } = useCatalog();
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [selectedSize, setSelectedSize] = useState("Select Size");
  const [sizeDropdownOpen, setSizeDropdownOpen] = useState(false);
  const [descriptionOpen, setDescriptionOpen] = useState(true);
  const [detailsOpen, setDetailsOpen] = useState(false);

  // Show only the product's own unique angles/images (never fall back to other products' images)
  const galleryImages = useMemo(() => {
    if (!product) return [];
    if (product.gallery && product.gallery.length > 0) {
      return [...new Set(product.gallery.filter(Boolean))];
    }
    return [...new Set([
      product.image,
      product.heroImage,
      product.macroImage
    ].filter(Boolean))];
  }, [product]);

  useEffect(() => {
    setActiveImageIndex(0);
  }, [product?.id]);

  if (!product) return null;

  const categoryMatch = categories.find((c) => c.id === product.category);
  const categoryLabel = categoryMatch?.name || (product.category
    ? product.category.charAt(0).toUpperCase() + product.category.slice(1)
    : "Rings");

  const displayTitle = product.name === "The Celestial Solitaire Diamond Ring" 
    ? "The Solitaire" 
    : product.name;

  const displaySubtitle = product.subtitle || "A timeless classic, reimagined.";

  const ringSizes = [
    "Size 5 (15.7 mm)",
    "Size 6 (16.5 mm)",
    "Size 7 (17.3 mm)",
    "Size 8 (18.1 mm)",
    "Size 9 (18.9 mm)",
    "Custom Atelier Size"
  ];

  return (
    <div 
      id="razo-product-detail"
      className="min-h-screen bg-[#0A020F] text-[#F6F1E8] pt-6 sm:pt-10 pb-28 px-4 sm:px-6 lg:px-12 selection:bg-[#E5C99B] selection:text-[#0A020F] product-detail-page"
    >
      {/* Ambient Velvet Lighting in Background */}
      <div 
        id="razo-pdp-ambient"
        className="fixed inset-0 pointer-events-none opacity-45 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#2D0B40] via-[#0D0315] to-[#07010C] z-0 pdp-ambient" 
      />

      <div className="relative z-10 max-w-7xl mx-auto">
        
        {/* Top Left Back Navigation Bar */}
        <div id="razo-pdp-top-nav" className="flex items-center justify-between mb-6 pb-3 border-b border-[#E5C99B]/15 pdp-top-nav">
          <button
            id="razo-pdp-back-btn"
            onClick={onBack}
            className="group inline-flex items-center gap-2 px-4 py-2 rounded-full border border-[#E5C99B]/35 bg-[#14061F]/90 hover:bg-[#E5C99B] text-[#E5C99B] hover:text-[#0A020F] transition-all duration-300 text-xs font-sans uppercase tracking-[0.16em] cursor-pointer pdp-back-btn shadow-lg"
            aria-label="Go Back"
          >
            <ArrowLeft className="w-4 h-4 transition-transform group-hover:-translate-x-1" />
            <span>Back</span>
          </button>

          <button
            onClick={onBackToHome}
            className="text-[11px] font-sans uppercase tracking-[0.18em] text-[#F6F1E8]/50 hover:text-[#E5C99B] transition-colors cursor-pointer"
          >
            Atelier Home
          </button>
        </div>

        {/* Main PDP 2-Column Split matching Reference Mockup */}
        <div 
          id="razo-pdp-grid"
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-14 items-start pdp-main-grid"
        >
          
          {/* ================================================================= */}
          {/* LEFT: 5 STACKED THUMBNAILS + LARGE HERO VISUAL                   */}
          {/* ================================================================= */}
          <div 
            id="razo-pdp-gallery-col"
            className="lg:col-span-7 flex flex-row gap-3 sm:gap-4 items-start pdp-gallery-col"
          >
            {/* Exactly 5 Vertical Square Thumbnails on the far left */}
            <div 
              id="razo-pdp-thumbs"
              className="flex flex-col gap-2.5 sm:gap-3 w-14 sm:w-16 lg:w-[72px] shrink-0 pdp-thumbs-strip"
            >
              {galleryImages.map((imgSrc, idx) => {
                const isActive = activeImageIndex === idx;
                return (
                  <button
                    key={idx}
                    id={`razo-thumb-${idx}`}
                    onClick={() => setActiveImageIndex(idx)}
                    className={`relative aspect-square w-full rounded-md overflow-hidden bg-[#14061F] transition-all duration-200 cursor-pointer pdp-thumb-btn ${
                      isActive 
                        ? 'ring-2 ring-[#E5C99B] shadow-[0_0_12px_rgba(229,201,155,0.4)] opacity-100 scale-[1.02]' 
                        : 'border border-[#E5C99B]/25 hover:border-[#E5C99B]/60 opacity-65 hover:opacity-100'
                    }`}
                    aria-label={`View angle ${idx + 1}`}
                  >
                    <img 
                      src={imgSrc} 
                      alt={`Angle ${idx + 1}`} 
                      width={1200}
                      height={1200}
                      loading="lazy"
                      decoding="async"
                      className="w-full h-full object-cover object-center" 
                    />
                  </button>
                );
              })}
            </div>

            {/* Large Center Stage Visual on Deep Velvet with Sparkle */}
            <div 
              id="razo-pdp-stage"
              className="relative aspect-square w-full rounded-xl sm:rounded-2xl overflow-hidden bg-[#120719] border border-[#E5C99B]/25 shadow-[0_16px_50px_rgba(0,0,0,0.7)] pdp-stage-visual flex-1"
            >
              <img
                src={galleryImages[activeImageIndex] || galleryImages[0]}
                alt={product.name}
                width={1200}
                height={1200}
                loading="eager"
                fetchpriority="high"
                decoding="async"
                className="w-full h-full object-cover object-center scale-[0.94] transition-all duration-700 pdp-main-img"
              />

              {/* Velvet Atmosphere Peripheral Vignettes */}
              <div className="absolute inset-0 bg-gradient-to-t from-[#0D0315]/85 via-transparent to-transparent opacity-65 pointer-events-none" />
              <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-[#0D0315]/50 to-transparent pointer-events-none" />

              {/* Top-Right Diamond Sparkle Emblem */}
              <div className="absolute top-4 right-4 pointer-events-none opacity-80">
                <Sparkles className="w-5 h-5 text-[#E5C99B] animate-pulse" />
              </div>
            </div>
          </div>

          {/* ================================================================= */}
          {/* RIGHT: DETAILS, SPECS TABLE, ADD TO BAG, TRUST BADGES, ACCORDION */}
          {/* ================================================================= */}
          <div 
            id="razo-pdp-details-col"
            className="lg:col-span-5 flex flex-col justify-start space-y-5 sm:space-y-6 pdp-details-col"
          >
            
            {/* 1. Breadcrumb: Collections / Rings */}
            <div 
              id="razo-pdp-crumb-trail"
              className="text-xs font-sans uppercase tracking-[0.22em] text-[#E5C99B]/80 font-medium pdp-crumb-trail"
            >
              <button 
                onClick={onBackToHome}
                className="hover:text-[#E5C99B] transition-colors cursor-pointer"
              >
                Collections
              </button>
              <span className="mx-2 text-[#E5C99B]/40">/</span>
              <button 
                onClick={onBack || onBackToHome}
                className="hover:text-[#E5C99B] transition-colors cursor-pointer text-[#E5C99B]"
              >
                {categoryLabel}
              </button>
            </div>

            {/* 2. Product Title (Cinzel Serif, elegant capital/title format) */}
            <h1 
              id="razo-pdp-title"
              className="font-cinzel text-3xl sm:text-4xl lg:text-5xl font-normal text-[#F6F1E8] tracking-[0.04em] leading-tight pdp-title"
            >
              {displayTitle}
            </h1>

            {/* 3. Subtitle / Tagline */}
            <p 
              id="razo-pdp-subtitle"
              className="font-editorial italic text-sm sm:text-base text-[#F6F1E8]/75 font-normal leading-relaxed -mt-1 pdp-subtitle"
            >
              {displaySubtitle}
            </p>

            {/* 4. Specifications Rows matching Mockup: Metal | Diamond | Size */}
            <div 
              id="razo-pdp-specs-rows"
              className="space-y-3.5 pt-4 pb-2 border-t border-[#E5C99B]/15 text-xs sm:text-sm font-sans pdp-specs-rows"
            >
              {/* Row 1: Metal */}
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E5C99B]/10">
                <span className="text-[#F6F1E8]/60 font-sans tracking-wider text-xs">Metal</span>
                <span className="text-[#F6F1E8] font-medium tracking-wide">
                  {product.specs?.metal?.includes('Platinum') ? 'Premium Metal' : (product.specs?.metal || 'Premium Metal')}
                </span>
              </div>

              {/* Row 2: Diamond */}
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E5C99B]/10">
                <span className="text-[#F6F1E8]/60 font-sans tracking-wider text-xs">Diamond</span>
                <span className="text-[#F6F1E8] font-medium tracking-wide">
                  {product.specs?.cut ? 'Brilliant Cut' : 'Brilliant Cut'}
                </span>
              </div>

              {/* Row 3: Size with Dropdown */}
              <div className="flex items-center justify-between pb-2.5 border-b border-[#E5C99B]/10 relative">
                <span className="text-[#F6F1E8]/60 font-sans tracking-wider text-xs">Size</span>
                
                <div className="relative">
                  <button
                    id="razo-size-select-btn"
                    onClick={() => setSizeDropdownOpen(!sizeDropdownOpen)}
                    className="inline-flex items-center justify-between gap-3 px-3.5 py-1.5 rounded border border-[#E5C99B]/35 hover:border-[#E5C99B] bg-[#14061F] text-xs text-[#F6F1E8] tracking-wider transition-colors cursor-pointer"
                  >
                    <span>{selectedSize}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-[#E5C99B]" />
                  </button>

                  {sizeDropdownOpen && (
                    <div className="absolute right-0 top-full mt-1.5 w-48 rounded-lg bg-[#1A0A26] border border-[#E5C99B]/35 shadow-2xl py-1.5 z-50">
                      {ringSizes.map((size) => (
                        <button
                          key={size}
                          onClick={() => {
                            setSelectedSize(size);
                            setSizeDropdownOpen(false);
                          }}
                          className={`w-full text-left px-3.5 py-2 text-xs font-sans transition-colors cursor-pointer ${
                            selectedSize === size 
                              ? 'text-[#E5C99B] bg-[#2A0E3D] font-medium' 
                              : 'text-[#F6F1E8]/75 hover:text-[#E5C99B] hover:bg-[#2A0E3D]/50'
                          }`}
                        >
                          {size}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 6. Exactly 3 Trust Icons in One Horizontal Line matching Mockup */}
            <div 
              id="razo-pdp-trust-badges"
              className="flex items-center justify-between text-[11px] sm:text-xs text-[#F6F1E8]/75 pt-3 pb-4 border-b border-[#E5C99B]/15 font-sans pdp-trust-badges"
            >
              <div className="inline-flex items-center gap-1.5">
                <Truck className="w-4 h-4 text-[#E5C99B]/90" />
                <span>Free Shipping</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <Gift className="w-4 h-4 text-[#E5C99B]/90" />
                <span>Elegant Packaging</span>
              </div>
              <div className="inline-flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4 text-[#E5C99B]/90" />
                <span>Lifetime Care</span>
              </div>
            </div>

            {/* 7. Bottom Accordion Sections: Description & Details */}
            <div id="razo-pdp-accordions" className="space-y-3 pt-1 pdp-accordions">
              
              {/* Description Accordion */}
              <div className="border-b border-[#E5C99B]/15 pb-3">
                <button
                  onClick={() => setDescriptionOpen(!descriptionOpen)}
                  className="w-full flex items-center justify-between text-xs sm:text-sm font-sans font-medium text-[#F6F1E8] tracking-wide hover:text-[#E5C99B] transition-colors cursor-pointer py-1"
                >
                  <span>Description</span>
                  {descriptionOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#E5C99B]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#E5C99B]" />
                  )}
                </button>
                {descriptionOpen && (
                  <div className="pt-2 text-xs sm:text-sm text-[#F6F1E8]/75 leading-relaxed font-sans">
                    <p>{product.description}</p>
                  </div>
                )}
              </div>

              {/* Details & Specifications Accordion */}
              <div className="border-b border-[#E5C99B]/15 pb-3">
                <button
                  onClick={() => setDetailsOpen(!detailsOpen)}
                  className="w-full flex items-center justify-between text-xs sm:text-sm font-sans font-medium text-[#F6F1E8] tracking-wide hover:text-[#E5C99B] transition-colors cursor-pointer py-1"
                >
                  <span>Details & Specifications</span>
                  {detailsOpen ? (
                    <ChevronUp className="w-4 h-4 text-[#E5C99B]" />
                  ) : (
                    <ChevronDown className="w-4 h-4 text-[#E5C99B]" />
                  )}
                </button>
                {detailsOpen && (
                  <div className="pt-2 text-xs sm:text-sm text-[#F6F1E8]/75 space-y-1.5 font-sans">
                    <p><strong>Metal:</strong> {product.specs?.metal || '950 Platinum / 18K White Gold'}</p>
                    <p><strong>Diamond Weight:</strong> {product.specs?.diamondWeight || '1.02 CT'}</p>
                    <p><strong>Clarity & Color:</strong> {product.specs?.clarity || 'VVS1'} · {product.specs?.color || 'D Colorless'}</p>
                    <p><strong>Gross Weight:</strong> {product.specs?.grossWeight || '2.840 GM'}</p>
                    <p><strong>Certification:</strong> {product.specs?.certification || 'GIA Certified'}</p>
                  </div>
                )}
              </div>

            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
