import React, { useState, useMemo } from 'react';
import {
  Plus,
  FolderPlus,
  Search,
  Pencil,
  Trash2,
  Eye,
  ChevronRight,
  X,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

export default function AdminProductsPage({
  categories = [],
  products = [],
  onOpenCategoryPage,
  onAddCategory,
  onEditCategory,
  onDeleteCategory,
  onAddProduct,
  onEditProduct,
  onPreviewProduct,
  onDeleteProduct,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const getCategoryCount = (catId) => products.filter((p) => p.category === catId).length;
  const getCategoryName = (catId) => categories.find((c) => c.id === catId)?.name || catId;

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) {
        return false;
      }
      if (!q) return true;
      const catName = getCategoryName(p.category).toLowerCase();
      return (
        String(p.name || '').toLowerCase().includes(q) ||
        String(p.sku || '').toLowerCase().includes(q) ||
        String(p.description || '').toLowerCase().includes(q) ||
        catName.includes(q)
      );
    });
  }, [products, categories, searchQuery, categoryFilter]);

  return (
    <div className="space-y-6">
      {/* Unified Catalogue Overview & Existing Categories Section */}
      <section className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl p-5 sm:p-6 space-y-5 shadow-lg">
        {/* Top Action & Summary Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-[#E5C99B]/15">
          <div className="space-y-1.5">
            <div className="flex flex-wrap items-center gap-2.5">
              <h2 className="font-cinzel text-lg sm:text-xl font-semibold text-[#F6F1E8]">
                Catalogue Overview
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E5C99B]/15 border border-[#E5C99B]/30 text-[11px] font-semibold text-[#E5C99B]">
                {categories.length} {categories.length === 1 ? 'Category' : 'Categories'}
              </span>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/10 border border-emerald-400/25 text-[11px] font-semibold text-emerald-300">
                {products.length} Total Products
              </span>
            </div>
            <p className="text-xs text-[#F6F1E8]/60">
              Click any category below to open its Category Product Page, or filter all creations in the table.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={onAddCategory}
              className="px-4 py-2.5 rounded-xl bg-[#0D0315] hover:bg-[#220E33] border border-[#E5C99B]/35 text-xs font-semibold text-[#E5C99B] inline-flex items-center gap-2 transition-colors cursor-pointer"
            >
              <FolderPlus className="w-4 h-4" />
              <span>Add Category</span>
            </button>

            <button
              type="button"
              onClick={onAddProduct}
              className="px-5 py-2.5 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-bold uppercase tracking-wider inline-flex items-center gap-2 shadow-[0_6px_20px_rgba(229,201,155,0.2)] transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Add Product</span>
            </button>
          </div>
        </div>

        {/* Categories Grid */}
        {categories.length === 0 ? (
          <div className="py-6 text-center text-xs text-[#F6F1E8]/60">
            No categories yet. Click <span className="text-[#E5C99B] font-semibold">Add Category</span> above to create one.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-3.5">
            {categories.map((cat) => {
              const count = getCategoryCount(cat.id);
              return (
                <div
                  key={cat.id}
                  onClick={() => onOpenCategoryPage(cat.id)}
                  className="group p-3.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/20 hover:border-[#E5C99B]/65 flex items-center justify-between gap-3 cursor-pointer transition-all"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-12 h-12 rounded-xl overflow-hidden bg-[#1A0A26] border border-[#E5C99B]/20 shrink-0">
                      {cat.image && (
                        <img
                          src={assetUrl(cat.image)}
                          alt={cat.name}
                          className="w-full h-full object-cover"
                        />
                      )}
                    </div>
                    <div className="min-w-0">
                      <div className="font-cinzel text-sm font-semibold text-[#F6F1E8] group-hover:text-[#E5C99B] truncate flex items-center gap-1">
                        <span className="truncate">{cat.name}</span>
                        <ChevronRight className="w-3.5 h-3.5 opacity-60 group-hover:translate-x-0.5 transition-transform shrink-0" />
                      </div>
                      <div className="text-xs text-[#E5C99B]/80">
                        {count} {count === 1 ? 'Product' : 'Products'}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => onEditCategory(cat)}
                      title="Edit category"
                      className="p-1.5 rounded-lg text-[#F6F1E8]/60 hover:text-[#E5C99B] hover:bg-[#1E0B2D] cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCategory(cat)}
                      title="Delete category"
                      className="p-1.5 rounded-lg text-[#F6F1E8]/60 hover:text-rose-400 hover:bg-rose-500/10 cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Products List with Search & Category Filtering */}
      <section className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl overflow-hidden shadow-xl">
        <div className="p-5 sm:p-6 border-b border-[#E5C99B]/15 space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <h3 className="font-cinzel text-base sm:text-lg font-semibold text-[#F6F1E8]">
                All Jewellery Creations
              </h3>
              <p className="text-xs text-[#F6F1E8]/55">
                Showing {filteredProducts.length} of {products.length} products
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
              {/* Search Box */}
              <div className="relative sm:w-64">
                <Search className="w-4 h-4 text-[#E5C99B]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, SKU, category..."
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

              {/* Category Select Filter */}
              <select
                value={categoryFilter}
                onChange={(e) => setCategoryFilter(e.target.value)}
                aria-label="Filter by category"
                className="px-3.5 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-xs sm:text-sm text-[#F6F1E8] focus:outline-none cursor-pointer"
              >
                <option value="all">All Categories ({products.length})</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name} ({getCategoryCount(cat.id)})
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {filteredProducts.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <p className="text-sm text-[#F6F1E8]/65">
              No products match your current search or category filter.
            </p>
            {(searchQuery || categoryFilter !== 'all') && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCategoryFilter('all');
                }}
                className="px-4 py-2 rounded-xl border border-[#E5C99B]/30 text-xs font-semibold text-[#E5C99B] hover:bg-[#1E0B2D] cursor-pointer"
              >
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5C99B]/15 text-[11px] uppercase tracking-[0.15em] text-[#F6F1E8]/55 bg-[#12061B]/60">
                  <th className="py-3.5 px-5 font-semibold">Product Name</th>
                  <th className="py-3.5 px-4 font-semibold">SKU</th>
                  <th className="py-3.5 px-4 font-semibold">Category</th>
                  <th className="py-3.5 px-4 font-semibold hidden lg:table-cell">Description</th>
                  <th className="py-3.5 px-4 font-semibold hidden sm:table-cell">Gallery</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C99B]/10 text-sm">
                {filteredProducts.map((product) => {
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
                            <div className="font-medium text-[#F6F1E8] truncate max-w-[230px]">
                              {product.name}
                            </div>
                            {product.subtitle && (
                              <div className="text-[11px] text-[#F6F1E8]/50 truncate max-w-[230px]">
                                {product.subtitle}
                              </div>
                            )}
                          </div>
                        </div>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-xs text-[#E5C99B] whitespace-nowrap">
                        {product.sku}
                      </td>
                      <td className="py-3.5 px-4">
                        <button
                          type="button"
                          onClick={() => onOpenCategoryPage(product.category)}
                          className="px-2.5 py-1 rounded-lg bg-[#0D0315] border border-[#E5C99B]/20 hover:border-[#E5C99B] text-xs text-[#F6F1E8]/85 hover:text-[#E5C99B] whitespace-nowrap cursor-pointer"
                        >
                          {getCategoryName(product.category)}
                        </button>
                      </td>
                      <td className="py-3.5 px-4 text-xs text-[#F6F1E8]/65 hidden lg:table-cell max-w-[260px]">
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
                            title="Inspect product"
                            className="p-2 rounded-lg bg-[#0D0315] border border-[#E5C99B]/15 text-[#F6F1E8]/70 hover:text-[#E5C99B] hover:border-[#E5C99B]/40 cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onEditProduct(product)}
                            title="Edit product"
                            className="p-2 rounded-lg bg-[#0D0315] border border-[#E5C99B]/15 text-[#E5C99B]/85 hover:text-[#E5C99B] hover:border-[#E5C99B]/40 cursor-pointer"
                          >
                            <Pencil className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onDeleteProduct(product)}
                            title="Delete product"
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
