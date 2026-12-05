import React, { useState, useEffect } from 'react';
import { AlertTriangle, X, Loader2 } from 'lucide-react';

export default function ConfirmModal({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm Delete',
  danger = true,
  categories = [],
  deletingCategoryId = null,
  affectedCount = 0,
  onConfirm,
  onClose,
}) {
  const [deleteMode, setDeleteMode] = useState('delete-products');
  const [reassignTo, setReassignTo] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const otherCategories = categories.filter((c) => c.id !== deletingCategoryId);

  useEffect(() => {
    if (isOpen) {
      setDeleteMode('delete-products');
      setReassignTo(otherCategories[0]?.id || '');
      setSubmitting(false);
    }
  }, [isOpen, deletingCategoryId]);

  if (!isOpen) return null;

  const handleConfirm = async () => {
    setSubmitting(true);
    try {
      await onConfirm({
        mode: deleteMode,
        reassignTo: deleteMode === 'reassign' ? reassignTo : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#160822] border border-[#E5C99B]/25 rounded-2xl p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4 mb-4">
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${danger ? 'bg-rose-500/15 text-rose-400 border border-rose-500/30' : 'bg-[#E5C99B]/15 text-[#E5C99B]'}`}>
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h2 className="font-cinzel text-lg font-semibold text-[#F6F1E8]">{title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#F6F1E8]/50 hover:text-[#F6F1E8] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-sm text-[#F6F1E8]/75 leading-relaxed mb-5">{message}</p>

        {deletingCategoryId && affectedCount > 0 && (
          <div className="mb-5 p-4 rounded-xl bg-[#0D0315] border border-[#E5C99B]/20 space-y-3">
            <div className="text-xs font-semibold text-[#E5C99B]">
              This category contains {affectedCount} {affectedCount === 1 ? 'product' : 'products'}. Choose how to handle them:
            </div>

            {otherCategories.length > 0 && (
              <label className="flex items-start gap-2.5 text-xs text-[#F6F1E8]/85 cursor-pointer">
                <input
                  type="radio"
                  name="catDeleteMode"
                  checked={deleteMode === 'reassign'}
                  onChange={() => setDeleteMode('reassign')}
                  className="mt-0.5 accent-[#E5C99B]"
                />
                <div className="flex-1 space-y-1.5">
                  <span>Move products to another category:</span>
                  {deleteMode === 'reassign' && (
                    <select
                      value={reassignTo}
                      onChange={(e) => setReassignTo(e.target.value)}
                      className="w-full px-3 py-2 rounded-lg bg-[#160822] border border-[#E5C99B]/30 text-xs text-[#F6F1E8] focus:outline-none focus:border-[#E5C99B]"
                    >
                      {otherCategories.map((cat) => (
                        <option key={cat.id} value={cat.id}>
                          {cat.name}
                        </option>
                      ))}
                    </select>
                  )}
                </div>
              </label>
            )}

            <label className="flex items-start gap-2.5 text-xs text-rose-200 cursor-pointer">
              <input
                type="radio"
                name="catDeleteMode"
                checked={deleteMode === 'delete-products'}
                onChange={() => setDeleteMode('delete-products')}
                className="mt-0.5 accent-rose-400"
              />
              <span>Delete category and all {affectedCount} products inside it</span>
            </label>
          </div>
        )}

        <div className="flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-[#E5C99B]/25 text-xs font-semibold text-[#F6F1E8]/80 hover:text-[#F6F1E8] hover:bg-[#1E0B2D] transition-colors cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="button"
            disabled={submitting}
            onClick={handleConfirm}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              danger
                ? 'bg-rose-500 hover:bg-rose-600 text-white'
                : 'bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719]'
            }`}
          >
            {submitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
            <span>{confirmLabel}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
