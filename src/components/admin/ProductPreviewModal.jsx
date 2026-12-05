import React, { useState, useEffect } from 'react';
import { X, Pencil, Star } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

export default function ProductPreviewModal({
  product,
  categoryName,
  onEdit,
  onClose,
}) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    setActiveIdx(0);
  }, [product?.id]);

  if (!product) return null;

  const images = Array.isArray(product.gallery) && product.gallery.length > 0
    ? [...new Set([product.image, ...product.gallery].filter(Boolean))]
    : [product.image].filter(Boolean);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#160822] border border-[#E5C99B]/25 rounded-2xl p-6 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5C99B]/15">
          <div>
            <span className="text-[11px] font-mono uppercase tracking-wider text-[#E5C99B]">
              {product.sku} · {categoryName}
            </span>
            <h2 className="font-cinzel text-lg sm:text-xl font-semibold text-[#F6F1E8] mt-0.5">
              {product.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#F6F1E8]/60 hover:text-[#F6F1E8] hover:bg-[#1E0B2D] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-12 gap-6">
          <div className="sm:col-span-6 space-y-3">
            <div className="aspect-square rounded-xl overflow-hidden bg-[#0D0315] border border-[#E5C99B]/20 relative">
              {images[activeIdx] && (
                <img
                  src={assetUrl(images[activeIdx])}
                  alt={product.name}
                  className="w-full h-full object-cover"
                />
              )}
              {images[activeIdx] === product.image && (
                <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg bg-[#E5C99B] text-[#120719] text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1">
                  <Star className="w-3 h-3 fill-[#120719]" />
                  <span>Main</span>
                </span>
              )}
            </div>

            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {images.map((img, i) => (
                  <button
                    key={img}
                    type="button"
                    onClick={() => setActiveIdx(i)}
                    className={`w-14 h-14 rounded-lg overflow-hidden shrink-0 border cursor-pointer ${
                      activeIdx === i ? 'border-[#E5C99B] ring-1 ring-[#E5C99B]' : 'border-[#E5C99B]/20 opacity-65 hover:opacity-100'
                    }`}
                  >
                    <img src={assetUrl(img)} alt="" className="w-full h-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="sm:col-span-6 flex flex-col justify-between space-y-4">
            <div className="space-y-3">
              {product.subtitle && (
                <p className="font-editorial italic text-base text-[#E5C99B]">{product.subtitle}</p>
              )}
              <p className="text-xs sm:text-sm text-[#F6F1E8]/80 leading-relaxed">
                {product.description}
              </p>

              {product.specs && Object.keys(product.specs).length > 0 && (
                <div className="pt-3 border-t border-[#E5C99B]/15 space-y-1.5 text-xs">
                  {Object.entries(product.specs).map(([k, v]) => (
                    <div key={k} className="flex justify-between gap-2">
                      <span className="text-[#F6F1E8]/55 capitalize">{k.replace(/([A-Z])/g, ' $1')}</span>
                      <span className="text-[#F6F1E8] font-medium text-right">{v}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E5C99B]/15">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 rounded-xl border border-[#E5C99B]/25 text-xs font-semibold text-[#F6F1E8]/80 hover:bg-[#1E0B2D] cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(product);
                }}
                className="px-5 py-2 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-1.5 cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit Product</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
