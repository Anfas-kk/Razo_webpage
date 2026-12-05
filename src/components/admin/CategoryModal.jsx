import React, { useState, useEffect, useRef } from 'react';
import { X, Upload, Image as ImageIcon, Loader2 } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { apiRequest, uploadImageFile } from '../../utils/adminApi';

export default function CategoryModal({
  isOpen,
  editingCategory = null,
  onSuccess,
  onClose,
}) {
  const [name, setName] = useState('');
  const [tagline, setTagline] = useState('');
  const [imagePath, setImagePath] = useState('');
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    setError('');
    if (editingCategory) {
      setName(editingCategory.name || '');
      setTagline(editingCategory.tagline || '');
      setImagePath(editingCategory.image || '');
    } else {
      setName('');
      setTagline('');
      setImagePath('');
    }
  }, [isOpen, editingCategory]);

  if (!isOpen) return null;

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const res = await uploadImageFile(file, 'categories');
      setImagePath(res.path);
    } catch (err) {
      setError(err.message || 'Failed to upload category image.');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim()) {
      setError('Category name is required.');
      return;
    }
    if (!imagePath) {
      setError('Please upload a category image.');
      return;
    }

    setSaving(true);
    try {
      const endpoint = editingCategory
        ? `api/categories/${encodeURIComponent(editingCategory.id)}`
        : 'api/categories';
      const method = editingCategory ? 'PUT' : 'POST';

      const data = await apiRequest(endpoint, {
        method,
        body: {
          name: name.trim(),
          tagline: tagline.trim(),
          image: imagePath,
        },
      });
      onSuccess(data.catalog, editingCategory ? 'Category updated successfully.' : 'Category created successfully.');
      onClose();
    } catch (err) {
      setError(err.message || 'Could not save category.');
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
        className="w-full max-w-lg bg-[#160822] border border-[#E5C99B]/25 rounded-2xl p-6 sm:p-7 shadow-2xl max-h-[90vh] overflow-y-auto"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between pb-4 mb-5 border-b border-[#E5C99B]/15">
          <div>
            <h2 className="font-cinzel text-lg sm:text-xl font-semibold text-[#F6F1E8]">
              {editingCategory ? 'Edit Category' : 'Add New Category'}
            </h2>
            <p className="text-xs text-[#F6F1E8]/55 mt-0.5">
              {editingCategory ? 'Update category name, tagline, or cover image' : 'Create a new showcase collection category'}
            </p>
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
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-2">
              Category Name *
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Pendants, Solitaire Rings, Bridal Sets"
              className="w-full px-4 py-3 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-2">
              Luxury Tagline <span className="text-[#F6F1E8]/40 normal-case tracking-normal">(optional)</span>
            </label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g., Crafted for a lifetime of devotion."
              className="w-full px-4 py-3 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-2">
              Category Image *
            </label>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
              onChange={handleImageUpload}
              className="hidden"
            />

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 p-4 rounded-xl bg-[#0D0315] border border-dashed border-[#E5C99B]/30">
              <div className="w-24 h-28 rounded-xl bg-[#1A0A26] border border-[#E5C99B]/20 overflow-hidden flex items-center justify-center shrink-0 mx-auto sm:mx-0">
                {imagePath ? (
                  <img
                    src={assetUrl(imagePath)}
                    alt="Category preview"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <ImageIcon className="w-7 h-7 text-[#E5C99B]/35" />
                )}
              </div>

              <div className="flex-1 text-center sm:text-left space-y-2">
                <p className="text-xs text-[#F6F1E8]/75">
                  Upload a high-resolution portrait image for this category card.
                </p>
                {imagePath && (
                  <p className="text-[11px] text-[#E5C99B]/75 font-mono truncate max-w-[260px]">
                    {imagePath}
                  </p>
                )}
                <button
                  type="button"
                  disabled={uploading}
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#1E0B2D] hover:bg-[#2A103F] border border-[#E5C99B]/35 text-xs font-semibold text-[#E5C99B] transition-colors cursor-pointer"
                >
                  {uploading ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Uploading...</span>
                    </>
                  ) : (
                    <>
                      <Upload className="w-3.5 h-3.5" />
                      <span>{imagePath ? 'Replace Image' : 'Upload Category Image'}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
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
              <span>{editingCategory ? 'Save Changes' : 'Create Category'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
