import React, { useState, useMemo } from 'react';
import {
  ArrowLeft,
  Plus,
  Search,
  Pencil,
  Trash2,
  Eye,
  X,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

export default function AdminCategoryProductsPage({
  category,
  products = [],
  onBack,
  onAddItem,
  onEditCategory,
  onDeleteCategory,
  onEditProduct,
  onPreviewProduct,
  onDeleteProduct,
}) {
  const [searchQuery, setSearchQuery] = useState('');

  const categoryProducts = useMemo(() => {
    const base = products.filter((p) => p.category === category?.id);
    const q = searchQuery.trim().toLowerCase();
    if (!q) return base;
    return base.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.sku || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q)
    );
  }, [products, category?.id, searchQuery]);

  if (!category) return null;

  return (
    <div className="space-y-6">
      {/* Top Breadcrumb + Add Item Button */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <button
          type="button"
          onClick={onBack}
          className="self-start inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-[#160822] border border-[#E5C99B]/20 hover:border-[#E5C99B]/50 text-xs font-semibold text-[#E5C99B] transition-colors cursor-pointer"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Products</span>
        </button>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => onEditCategory(category)}
            className="px-3.5 py-2.5 rounded-xl bg-[#160822] hover:bg-[#210C33] border border-[#E5C99B]/25 text-xs font-semibold text-[#F6F1E8]/85 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Pencil className="w-3.5 h-3.5 text-[#E5C99B]" />
            <span>Edit Category</span>
          </button>

          <button
            type="button"
            onClick={() => onDeleteCategory(category)}
            className="px-3.5 py-2.5 rounded-xl bg-[#160822] hover:bg-rose-500/15 border border-rose-500/25 text-xs font-semibold text-rose-300 inline-flex items-center gap-1.5 cursor-pointer"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>Delete</span>
          </button>

          <button
            type="button"
            onClick={() => onAddItem(category.id)}
            className="px-5 py-2.5 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-[0_6px_20px_rgba(229,201,155,0.22)] cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Item</span>
          </button>
        </div>
      </div>

      {/* Category Summary Banner */}
      <div className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-5 shadow-lg">
        <div className="flex items-center gap-4">
          <div className="w-16 h-20 rounded-xl overflow-hidden bg-[#0D0315] border border-[#E5C99B]/25 shrink-0">
            {category.image && (
              <img
                src={assetUrl(category.image)}
                alt={category.name}
                className="w-full h-full object-cover"
              />
            )}
          </div>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-cinzel text-xl sm:text-2xl font-semibold text-[#F6F1E8]">
                {category.name}
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E5C99B]/15 border border-[#E5C99B]/30 text-[11px] font-semibold text-[#E5C99B]">
                {products.filter((p) => p.category === category.id).length} Items
              </span>
            </div>
            {category.tagline && (
              <p className="font-editorial italic text-sm text-[#E5C99B]/80 mt-1">
                {category.tagline}
              </p>
            )}
          </div>
        </div>

        {/* Search within category */}
        <div className="relative sm:w-64">
          <Search className="w-4 h-4 text-[#E5C99B]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={`Search in ${category.name}...`}
            className="w-full pl-10 pr-8 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-xs sm:text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#F6F1E8]/50 hover:text-[#F6F1E8] cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Category Products Table */}
      <section className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl overflow-hidden shadow-xl">
        {categoryProducts.length === 0 ? (
          <div className="p-12 text-center space-y-4">
            <p className="text-sm text-[#F6F1E8]/65">
              {searchQuery
                ? `No items in ${category.name} match "${searchQuery}".`
                : `No jewellery pieces in ${category.name} yet.`}
            </p>
            {!searchQuery && (
              <button
                type="button"
                onClick={() => onAddItem(category.id)}
                className="px-5 py-2.5 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
                <span>Add First Item</span>
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5C99B]/15 text-[11px] uppercase tracking-[0.15em] text-[#F6F1E8]/55 bg-[#12061B]/60">
                  <th className="py-3.5 px-5 font-semibold">Product</th>
                  <th className="py-3.5 px-4 font-semibold">SKU</th>
                  <th className="py-3.5 px-4 font-semibold hidden md:table-cell">Description</th>
                  <th className="py-3.5 px-4 font-semibold hidden sm:table-cell">Images</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C99B]/10 text-sm">
                {categoryProducts.map((product) => {
                  const imgCount = Array.isArray(product.gallery) && product.gallery.length > 0
                    ? product.gallery.length
                    : product.image ? 1 : 0;
                  return (
                    <tr key={product.id} className="hover:bg-[#1C0A2B]/60 transition-colors">
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#0D0315] border border-[#E5C99B]/20 shrink-0">
                            {product.image && (
                              <img
                                src={assetUrl(product.image)}
                                alt={product.name}
                                className="w-full h-full object-cover"
                              />
                            )}
                          </div>
                          <div className="min-w-0">
                            <div className="font-medium text-[#F6F1E8] truncate max-w-[260px]">
                              {product.name}
                            </div>
                            {product.subtitle && (
                              <div className="text-[11px] text-[#F6F1E8]/50 truncate max-w-[260px]">
                                {product.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#E5C99B] whitespace-nowrap">
                        {product.sku}
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#F6F1E8]/65 hidden md:table-cell max-w-[320px]">
                        <p className="line-clamp-2">{product.description}</p>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#F6F1E8]/65 hidden sm:table-cell whitespace-nowrap">
                        {imgCount} {imgCount === 1 ? 'image' : 'images'}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => onPreviewProduct(product)}
                            title="Inspect item"
                            className="p-2 rounded-lg bg-[#0D0315] border border-[#E5C99B]/15 text-[#F6F1E8]/70 hover:text-[#E5C99B] hover:border-[#E5C99B]/40 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditProduct(product)}
                            title="Edit item"
                            className="p-2 rounded-lg bg-[#0D0315] border border-[#E5C99B]/15 text-[#E5C99B]/85 hover:text-[#E5C99B] hover:border-[#E5C99B]/40 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(product)}
                            title="Delete item"
                            className="p-2 rounded-lg bg-[#0D0315] border border-rose-500/20 text-rose-400 hover:bg-rose-500/15 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
