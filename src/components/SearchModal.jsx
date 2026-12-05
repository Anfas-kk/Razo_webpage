import React, { useState, useEffect } from 'react';
import { X, Search, Sparkles, ArrowRight } from 'lucide-react';
import { useCatalog } from '../context/CatalogContext';
import { useScrollLock } from '../utils/scroll';

export default function SearchModal({ isOpen, onClose, onSelectProduct }) {
  const { products: PRODUCTS } = useCatalog();
  const [query, setQuery] = useState('');

  useScrollLock(isOpen);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const results = query.trim() === '' 
    ? PRODUCTS.slice(0, 4) 
    : PRODUCTS.filter(p => 
        p.name.toLowerCase().includes(query.toLowerCase()) ||
        p.subtitle?.toLowerCase().includes(query.toLowerCase()) ||
        p.category.toLowerCase().includes(query.toLowerCase()) ||
        p.sku?.toLowerCase().includes(query.toLowerCase())
      );

  return (
    <div
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Search Creations"
      className="fixed inset-0 z-50 flex items-start justify-center pt-24 px-4 bg-[#0D0417]/90 backdrop-blur-xl animate-fade-in overscroll-contain search-modal-overlay"
    >
      <div 
        className="w-full max-w-2xl bg-[#1A0B2E] border border-[#D4AF37]/40 rounded-3xl p-6 shadow-2xl search-modal-dialog"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between border-b border-[#D4AF37]/25 pb-4 mb-4 search-modal-header">
          <div className="flex items-center gap-3 flex-1 search-input-wrap">
            <Search className="w-5 h-5 text-[#E9C885] search-input-icon" />
            <input
              type="text"
              autoFocus
              placeholder="Search Solitaires, Mookuthi, Emeralds, Bangles, SKU..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full bg-transparent text-sm sm:text-base text-[#F9F6F0] placeholder-[#F9F6F0]/40 focus:outline-none search-input-field"
            />
          </div>
          <button
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-white/10 flex items-center justify-center text-[#F9F6F0]/60 hover:text-[#F9F6F0] search-modal-close-btn"
          >
            <X className="w-4 h-4 search-close-icon" />
          </button>
        </div>

        <div className="text-[11px] uppercase tracking-wider text-[#E9C885] mb-3 search-count-label">
          {query.trim() === '' ? 'Featured Creations' : `Matches (${results.length})`}
        </div>

        <div className="space-y-3 max-h-[60vh] overflow-y-auto overscroll-contain pr-1 search-results-list">
          {results.length === 0 ? (
            <div className="py-8 text-center text-sm text-[#F9F6F0]/60 search-empty-state">
              No bespoke creations found for "{query}".
            </div>
          ) : (
            results.map(product => (
              <div
                key={product.id}
                onClick={() => {
                  onSelectProduct(product);
                  onClose();
                }}
                className="flex items-center justify-between p-3 rounded-2xl bg-[#0D0417]/60 border border-[#D4AF37]/20 hover:border-[#E9C885] hover:bg-[#1A0B2E] transition-all cursor-pointer group search-result-item"
              >
                <div className="flex items-center gap-3 search-result-main">
                  <img src={product.image} alt={product.name} width={48} height={48} loading="lazy" decoding="async" className="w-12 h-12 rounded-lg object-cover search-result-thumb" />
                  <div className="search-result-info">
                    <h4 className="font-cinzel text-xs sm:text-sm font-bold text-[#F9F6F0] group-hover:text-[#E9C885] transition-colors search-result-title">
                      {product.name}
                    </h4>
                    <p className="text-[11px] text-[#F9F6F0]/50 search-result-specs">
                      {product.specs?.metal ? `${product.specs.metal} · ${product.specs.diamondWeight || product.specs.gemstoneWeight || product.sku}` : `SKU: ${product.sku}`}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 search-result-price-wrap">
                  <span className="font-bold text-xs sm:text-sm text-[#E9C885] search-result-price">{product.price || product.sku}</span>
                  <ArrowRight className="w-4 h-4 text-[#E9C885] group-hover:translate-x-1 transition-transform search-result-arrow" />
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
