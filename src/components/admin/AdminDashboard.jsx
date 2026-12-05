import React, { useMemo } from 'react';
import {
  FolderKanban,
  Gem,
  Plus,
  ArrowRight,
  Pencil,
  Trash2,
  Eye,
  FolderPlus,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

export default function AdminDashboard({
  categories = [],
  products = [],
  onOpenCategoryPage,
  onNavigateProducts,
  onAddCategory,
  onAddProduct,
  onEditProduct,
  onPreviewProduct,
  onDeleteProduct,
}) {
  const getCategoryName = (catId) => categories.find((c) => c.id === catId)?.name || catId;

  const recentProducts = useMemo(() => {
    return products
      .map((p, index) => ({
        product: p,
        index,
        ts: p.updatedAt ? new Date(p.updatedAt).getTime() : 0,
      }))
      .sort((a, b) => {
        if (b.ts !== a.ts) return b.ts - a.ts;
        return b.index - a.index;
      })
      .slice(0, 10)
      .map((entry) => entry.product);
  }, [products]);

  return (
    <div className="space-y-8">
      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-5">
        {/* Total Categories */}
        <div className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#F6F1E8]/55 font-semibold">
                Total Categories
              </span>
              <div className="font-cinzel text-3xl sm:text-4xl font-semibold text-[#F6F1E8] mt-1.5">
                {categories.length}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#E5C99B]/12 border border-[#E5C99B]/25 flex items-center justify-center text-[#E5C99B]">
              <FolderKanban className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#E5C99B]/10">
            <span className="text-xs text-[#F6F1E8]/60">Active showcase collections</span>
            <button
              type="button"
              onClick={onAddCategory}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5C99B] hover:underline cursor-pointer"
            >
              <FolderPlus className="w-3.5 h-3.5" />
              <span>Add Category</span>
            </button>
          </div>
        </div>

        {/* Total Products */}
        <div className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl p-5 sm:p-6 flex flex-col justify-between gap-4 shadow-lg">
          <div className="flex items-start justify-between">
            <div>
              <span className="text-[11px] uppercase tracking-[0.2em] text-[#F6F1E8]/55 font-semibold">
                Total Products
              </span>
              <div className="font-cinzel text-3xl sm:text-4xl font-semibold text-[#F6F1E8] mt-1.5">
                {products.length}
              </div>
            </div>
            <div className="w-11 h-11 rounded-xl bg-[#E5C99B]/12 border border-[#E5C99B]/25 flex items-center justify-center text-[#E5C99B]">
              <Gem className="w-5 h-5" />
            </div>
          </div>
          <div className="flex items-center justify-between pt-3 border-t border-[#E5C99B]/10">
            <span className="text-xs text-[#F6F1E8]/60">Curated jewellery pieces</span>
            <button
              type="button"
              onClick={onAddProduct}
              className="inline-flex items-center gap-1 text-xs font-semibold text-[#E5C99B] hover:underline cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Product</span>
            </button>
          </div>
        </div>
      </div>

      {/* Recent Creations Table (Last Updated 10 Products) */}
      <section className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl overflow-hidden shadow-xl">
        <div className="px-5 sm:px-6 py-4 border-b border-[#E5C99B]/15 flex items-center justify-between gap-3">
          <div>
            <h2 className="font-cinzel text-base sm:text-lg font-semibold text-[#F6F1E8]">
              Recent Creations
            </h2>
            <p className="text-xs text-[#F6F1E8]/55">Last updated 10 products in the showcase catalogue</p>
          </div>
          <button
            type="button"
            onClick={onNavigateProducts}
            className="text-xs font-semibold text-[#E5C99B] hover:underline inline-flex items-center gap-1 cursor-pointer"
          >
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#E5C99B]/15 text-[11px] uppercase tracking-[0.15em] text-[#F6F1E8]/55 bg-[#12061B]/60">
                <th className="py-3.5 px-5 font-semibold">Product</th>
                <th className="py-3.5 px-4 font-semibold">SKU</th>
                <th className="py-3.5 px-4 font-semibold">Category</th>
                <th className="py-3.5 px-4 font-semibold hidden md:table-cell">Images</th>
                <th className="py-3.5 px-4 font-semibold hidden sm:table-cell">Last Updated</th>
                <th className="py-3.5 px-5 font-semibold text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E5C99B]/10 text-sm">
              {recentProducts.map((product) => {
                const imgCount = Array.isArray(product.gallery) && product.gallery.length > 0
                  ? product.gallery.length
                  : product.image ? 1 : 0;
                const updatedLabel = product.updatedAt
                  ? new Date(product.updatedAt).toLocaleString([], {
                      month: 'short',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })
                  : 'Catalogue Base';
                return (
                  <tr key={product.id} className="hover:bg-[#1C0A2B]/60 transition-colors">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3">
                        <div className="w-11 h-11 rounded-xl overflow-hidden bg-[#0D0315] border border-[#E5C99B]/20 shrink-0">
                          {product.image && (
                            <img
                              src={assetUrl(product.image)}
                              alt={product.name}
                              className="w-full h-full object-cover"
                            />
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="font-medium text-[#F6F1E8] truncate max-w-[240px]">
                            {product.name}
                          </div>
                          <div className="text-xs text-[#F6F1E8]/50 truncate max-w-[240px]">
                            {product.description}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-mono text-xs text-[#E5C99B]">
                      {product.sku}
                    </td>
                    <td className="py-3.5 px-4">
                      <button
                        type="button"
                        onClick={() => onOpenCategoryPage(product.category)}
                        className="px-2.5 py-1 rounded-lg bg-[#0D0315] border border-[#E5C99B]/20 hover:border-[#E5C99B] text-xs text-[#F6F1E8]/85 hover:text-[#E5C99B] transition-colors cursor-pointer"
                      >
                        {getCategoryName(product.category)}
                      </button>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#F6F1E8]/65 hidden md:table-cell">
                      {imgCount} {imgCount === 1 ? 'image' : 'images'}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#F6F1E8]/65 hidden sm:table-cell whitespace-nowrap">
                      {updatedLabel}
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
                          className="p-2 rounded-lg bg-[#0D0315] border border-[#E5C99B]/15 text-[#E5C99B]/80 hover:text-[#E5C99B] hover:border-[#E5C99B]/40 cursor-pointer"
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
      </section>
    </div>
  );
}
