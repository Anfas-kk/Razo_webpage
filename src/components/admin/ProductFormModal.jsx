import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Upload,
  Star,
  Trash2,
  Plus,
  Loader2,
  ChevronDown,
  ChevronUp,
  Image as ImageIcon,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { apiRequest, uploadImageFile } from '../../utils/adminApi';

export default function ProductFormModal({
  isOpen,
  editingProduct = null,
  initialPrefill = null,
  categories = [],
  onSuccess,
  onClose,
}) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [category, setCategory] = useState('');
  const [description, setDescription] = useState('');
  const [gallery, setGallery] = useState([]);
  const [mainImage, setMainImage] = useState('');

  // Optional showcase fields
  const [showOptional, setShowOptional] = useState(false);
  const [subtitle, setSubtitle] = useState('');
  const [tag, setTag] = useState('');
  const [price, setPrice] = useState('');
  const [metal, setMetal] = useState('');
  const [diamondWeight, setDiamondWeight] = useState('');
  const [certification, setCertification] = useState('');

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    setShowOptional(false);

    if (editingProduct) {
      const existingGallery = Array.isArray(editingProduct.gallery) && editingProduct.gallery.length > 0
        ? editingProduct.gallery
        : [editingProduct.image, editingProduct.heroImage, editingProduct.macroImage].filter(Boolean);
      const uniqueGallery = [...new Set(existingGallery)];
      const chosenMain = editingProduct.image && uniqueGallery.includes(editingProduct.image)
        ? editingProduct.image
        : uniqueGallery[0] || '';

      setName(editingProduct.name || '');
      setSku(editingProduct.sku || '');
      setCategory(editingProduct.category || categories[0]?.id || '');
      setDescription(editingProduct.description || '');
      setGallery(uniqueGallery);
      setMainImage(chosenMain);

      setSubtitle(editingProduct.subtitle || '');
      setTag(editingProduct.tag || '');
      setPrice(editingProduct.price || '');
      setMetal(editingProduct.specs?.metal || '');
      setDiamondWeight(editingProduct.specs?.diamondWeight || '');
      setCertification(editingProduct.specs?.certification || '');
    } else {
      setName(initialPrefill?.name || '');
      setSku(initialPrefill?.sku || '');
      setCategory(initialPrefill?.category || categories[0]?.id || '');
      setDescription('');
      setGallery([]);
      setMainImage('');

      setSubtitle('');
      setTag('');
      setPrice('');
      setMetal('');
      setDiamondWeight('');
      setCertification('');
    }
  }, [isOpen, editingProduct, initialPrefill, categories]);

  if (!isOpen) return null;

  const handleFilesSelected = async (e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setError('');
    setUploading(true);
    try {
      const uploadedPaths = [];
      for (const file of files) {
        const res = await uploadImageFile(file, 'products');
        if (res?.path) uploadedPaths.push(res.path);
      }

      setGallery((prev) => {
        const merged = [...new Set([...prev, ...uploadedPaths])];
        if (!mainImage && merged.length > 0) {
          setMainImage(merged[0]);
        }
        return merged;
      });
    } catch (err) {
      setError(err.message || 'Failed to upload product image(s).');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleRemoveImage = (imgPath) => {
    setGallery((prev) => {
      const next = prev.filter((p) => p !== imgPath);
      if (mainImage === imgPath) {
        setMainImage(next[0] || '');
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Product name is required.');
      return;
    }
    if (!sku.trim()) {
      setError('Product code / SKU is required.');
      return;
    }
    if (!category) {
      setError('Please select a category.');
      return;
    }
    if (!description.trim()) {
      setError('Product description is required.');
      return;
    }
    if (gallery.length === 0) {
      setError('At least ONE product image is mandatory.');
      return;
    }

    const chosenMain = mainImage && gallery.includes(mainImage) ? mainImage : gallery[0];

    const mergedSpecs = {
      ...(editingProduct?.specs || {}),
      ...(metal.trim() ? { metal: metal.trim() } : {}),
      ...(diamondWeight.trim() ? { diamondWeight: diamondWeight.trim() } : {}),
      ...(certification.trim() ? { certification: certification.trim() } : {}),
    };

    const payload = {
      name: name.trim(),
      sku: sku.trim(),
      category,
      description: description.trim(),
      gallery,
      image: chosenMain,
      subtitle: subtitle.trim(),
      tag: tag.trim(),
      price: price.trim(),
      ...(Object.keys(mergedSpecs).length > 0 ? { specs: mergedSpecs } : {}),
    };

    setSaving(true);
    try {
      const endpoint = editingProduct
        ? `api/products/${encodeURIComponent(editingProduct.id)}`
        : 'api/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const data = await apiRequest(endpoint, { method, body: payload });
      onSuccess(data.catalog, editingProduct ? 'Product updated successfully.' : 'Product added to catalogue.');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save product.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#160822] border border-[#E5C99B]/25 rounded-2xl p-6 sm:p-7 shadow-2xl max-h-[92vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5C99B]/15">
          <div>
            {!editingProduct && (
              <span className="text-[10px] uppercase tracking-[0.22em] text-[#E5C99B] font-semibold block mb-1">
                Step 2 of 2 · Creation Details
              </span>
            )}
            <h2 className="font-cinzel text-lg sm:text-xl font-semibold text-[#F6F1E8]">
              {editingProduct ? 'Edit Product' : 'Add New Product'}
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

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-1.5">
                Product Name *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Sovereign Solitaire Ring"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-1.5">
                Product Code / SKU *
              </label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                placeholder="e.g., RZ-RNG-105"
                className="w-full px-4 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none uppercase"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-1.5">
              Category *
            </label>
            <select
              required
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] focus:outline-none"
            >
              <option value="" disabled>
                Select category
              </option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-1.5">
              Description *
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the craftsmanship, stone setting, and design inspiration..."
              className="w-full px-4 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none resize-y"
            />
          </div>

          {/* Multiple Product Images & Main Image Selection */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold">
                Product Images * <span className="text-[#F6F1E8]/50 normal-case tracking-normal">(At least 1 required · Click star to select Main Image)</span>
              </label>
              <span className="text-[11px] text-[#E5C99B]/80 font-mono">
                {gallery.length} {gallery.length === 1 ? 'image' : 'images'}
              </span>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              multiple
              accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
              onChange={handleFilesSelected}
              className="hidden"
            />

            <div className="p-4 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 space-y-4">
              {gallery.length === 0 ? (
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="w-full py-8 border border-dashed border-[#E5C99B]/35 hover:border-[#E5C99B] rounded-xl flex flex-col items-center justify-center gap-2 text-center transition-colors cursor-pointer"
                >
                  {uploading ? (
                    <Loader2 className="w-7 h-7 text-[#E5C99B] animate-spin" />
                  ) : (
                    <ImageIcon className="w-8 h-8 text-[#E5C99B]/60" />
                  )}
                  <div className="text-xs font-semibold text-[#F6F1E8]">
                    {uploading ? 'Uploading images...' : 'Click to upload product images'}
                  </div>
                  <div className="text-[11px] text-[#F6F1E8]/50">
                    Select one or multiple files (PNG, JPG, WEBP)
                  </div>
                </button>
              ) : (
                <>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {gallery.map((imgPath, index) => {
                      const isMain = mainImage === imgPath;
                      return (
                        <div
                          key={imgPath}
                          className={`group relative aspect-square rounded-xl overflow-hidden bg-[#1A0A26] border transition-all ${
                            isMain
                              ? 'border-[#E5C99B] ring-2 ring-[#E5C99B]/40'
                              : 'border-[#E5C99B]/20 hover:border-[#E5C99B]/60'
                          }`}
                        >
                          <img
                            src={assetUrl(imgPath)}
                            alt={`Product angle ${index + 1}`}
                            className="w-full h-full object-cover"
                          />

                          {/* Main Image Selection Button */}
                          <button
                            type="button"
                            onClick={() => setMainImage(imgPath)}
                            title={isMain ? 'Main Showcase Image' : 'Set as Main Image'}
                            className={`absolute top-2 left-2 px-2 py-1 rounded-lg text-[10px] font-bold uppercase tracking-wider inline-flex items-center gap-1 transition-all cursor-pointer ${
                              isMain
                                ? 'bg-[#E5C99B] text-[#120719] shadow-md'
                                : 'bg-[#0D0315]/85 text-[#F6F1E8]/80 hover:text-[#E5C99B] border border-[#E5C99B]/30'
                            }`}
                          >
                            <Star className={`w-3 h-3 ${isMain ? 'fill-[#120719]' : ''}`} />
                            <span>{isMain ? 'Main' : 'Set Main'}</span>
                          </button>

                          {/* Remove Image Button */}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(imgPath)}
                            title="Remove image"
                            className="absolute top-2 right-2 p-1.5 rounded-lg bg-black/75 hover:bg-rose-600 text-white/80 hover:text-white transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      );
                    })}

                    {/* Add Additional Image Tile */}
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="aspect-square rounded-xl border border-dashed border-[#E5C99B]/35 hover:border-[#E5C99B] bg-[#160822]/60 hover:bg-[#1E0B2D] flex flex-col items-center justify-center gap-1.5 text-[#E5C99B] transition-colors cursor-pointer"
                    >
                      {uploading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Plus className="w-5 h-5" />
                      )}
                      <span className="text-[11px] font-semibold">
                        {uploading ? 'Uploading...' : 'Add Images'}
                      </span>
                    </button>
                  </div>

                  <div className="flex items-center justify-between text-[11px] text-[#F6F1E8]/60 pt-1">
                    <span>
                      Main image: <span className="text-[#E5C99B] font-mono">{mainImage || gallery[0]}</span>
                    </span>
                    <button
                      type="button"
                      disabled={uploading}
                      onClick={() => fileInputRef.current?.click()}
                      className="inline-flex items-center gap-1.5 text-[#E5C99B] hover:underline font-medium cursor-pointer"
                    >
                      <Upload className="w-3 h-3" />
                      <span>Upload Additional Images</span>
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Optional Atelier Showcase Details */}
          <div className="rounded-xl border border-[#E5C99B]/15 bg-[#0D0315]/60">
            <button
              type="button"
              onClick={() => setShowOptional((prev) => !prev)}
              className="w-full px-4 py-3 flex items-center justify-between text-xs font-semibold text-[#E5C99B]/90 hover:text-[#E5C99B] cursor-pointer"
            >
              <span>Optional Showcase Specs & Display Label</span>
              {showOptional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
            </button>

            {showOptional && (
              <div className="px-4 pb-4 pt-1 grid grid-cols-1 sm:grid-cols-2 gap-3.5 border-t border-[#E5C99B]/10">
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#F6F1E8]/60 mb-1">
                    Subtitle
                  </label>
                  <input
                    type="text"
                    value={subtitle}
                    onChange={(e) => setSubtitle(e.target.value)}
                    placeholder="e.g., Four-Prong Brilliant Solitaire"
                    className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/20 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#F6F1E8]/60 mb-1">
                    Badge Tag
                  </label>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="e.g., Atelier Signature"
                    className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/20 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#F6F1E8]/60 mb-1">
                    Display Valuation (Optional)
                  </label>
                  <input
                    type="text"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    placeholder="e.g., ₹ 1,45,000"
                    className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/20 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#F6F1E8]/60 mb-1">
                    Metal
                  </label>
                  <input
                    type="text"
                    value={metal}
                    onChange={(e) => setMetal(e.target.value)}
                    placeholder="e.g., 18K Yellow Gold"
                    className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/20 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#F6F1E8]/60 mb-1">
                    Diamond Weight
                  </label>
                  <input
                    type="text"
                    value={diamondWeight}
                    onChange={(e) => setDiamondWeight(e.target.value)}
                    placeholder="e.g., 0.85 CT"
                    className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/20 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                  />
                </div>
                <div>
                  <label className="block text-[10px] uppercase tracking-wider text-[#F6F1E8]/60 mb-1">
                    Certification
                  </label>
                  <input
                    type="text"
                    value={certification}
                    onChange={(e) => setCertification(e.target.value)}
                    placeholder="e.g., IGI Certified"
                    className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/20 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                  />
                </div>
              </div>
            )}
          </div>

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5C99B]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E5C99B]/25 text-xs font-semibold text-[#F6F1E8]/80 hover:bg-[#1E0B2D] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving || uploading}
              className="px-6 py-2.5 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] disabled:opacity-60 text-[#120719] text-xs font-bold uppercase tracking-[0.15em] flex items-center gap-2 cursor-pointer"
            >
              {saving && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
              <span>{editingProduct ? 'Save Product' : 'Add Product'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
