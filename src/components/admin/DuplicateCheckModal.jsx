import React, { useState, useMemo, useEffect } from 'react';
import { X, Search, AlertCircle, CheckCircle2, ArrowRight, Pencil } from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';
import { apiRequest } from '../../utils/adminApi';

export default function DuplicateCheckModal({
  isOpen,
  products = [],
  categories = [],
  defaultCategory = '',
  onProceedToAdd,
  onEditExisting,
  onClose,
}) {
  const [name, setName] = useState('');
  const [sku, setSku] = useState('');
  const [checking, setChecking] = useState(false);
  const [serverResult, setServerResult] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (isOpen) {
      setName('');
      setSku('');
      setServerResult(null);
      setError('');
      setChecking(false);
    }
  }, [isOpen]);

  const liveMatches = useMemo(() => {
    const qName = name.trim().toLowerCase();
    const qSku = sku.trim().toLowerCase();
    if (!qName && !qSku) return { exact: [], similar: [] };

    const exact = products.filter(
      (p) =>
        (qSku && String(p.sku || '').trim().toLowerCase() === qSku) ||
        (qName && String(p.name || '').trim().toLowerCase() === qName)
    );

    const similar = products.filter((p) => {
      if (exact.some((m) => m.id === p.id)) return false;
      const pName = String(p.name || '').trim().toLowerCase();
      const pSku = String(p.sku || '').trim().toLowerCase();
      return (
        (qName.length >= 3 && (pName.includes(qName) || qName.includes(pName))) ||
        (qSku.length >= 2 && (pSku.includes(qSku) || qSku.includes(pSku)))
      );
    });

    return { exact, similar: similar.slice(0, 4) };
  }, [name, sku, products]);

  if (!isOpen) return null;

  const getCategoryName = (catId) => categories.find((c) => c.id === catId)?.name || catId;

  const handleCheckAndProceed = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() && !sku.trim()) {
      setError('Enter a Product Name or Product Code / SKU to check for duplicates.');
      return;
    }

    setChecking(true);
    try {
      const res = await apiRequest('api/products/check-duplicate', {
        method: 'POST',
        body: { name: name.trim(), sku: sku.trim() },
      });
      setServerResult(res);
      if (!res.exactExists && (!res.similarMatches || res.similarMatches.length === 0)) {
        onProceedToAdd({
          name: name.trim(),
          sku: sku.trim(),
          category: defaultCategory,
        });
      }
    } catch (err) {
      setError(err.message || 'Unable to verify duplicates.');
    } finally {
      setChecking(false);
    }
  };

  const exactMatches = serverResult?.exactMatches || liveMatches.exact;
  const similarMatches = serverResult?.similarMatches || liveMatches.similar;
  const hasExactDuplicate = exactMatches.length > 0;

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
            <span className="text-[10px] uppercase tracking-[0.22em] text-[#E5C99B] font-semibold block mb-1">
              Step 1 of 2 · Duplicate Guard
            </span>
            <h2 className="font-cinzel text-lg sm:text-xl font-semibold text-[#F6F1E8]">
              Check Product Availability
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

        <p className="text-xs text-[#F6F1E8]/70 leading-relaxed mb-5">
          Before opening the Add Product form, verify that the product name and SKU do not already exist in the RAZO catalogue.
        </p>

        {error && (
          <div className="mb-4 px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
            {error}
          </div>
        )}

        <form onSubmit={handleCheckAndProceed} className="space-y-4">
          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-1.5">
              Product Name
            </label>
            <div className="relative">
              <Search className="w-4 h-4 text-[#E5C99B]/50 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                autoFocus
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setServerResult(null);
                }}
                placeholder="e.g., Celestial Emerald Ring"
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-[11px] uppercase tracking-[0.18em] text-[#E5C99B] font-semibold mb-1.5">
              Product Code / SKU
            </label>
            <input
              type="text"
              value={sku}
              onChange={(e) => {
                setSku(e.target.value);
                setServerResult(null);
              }}
              placeholder="e.g., RZ-RNG-105"
              className="w-full px-4 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-sm text-[#F6F1E8] placeholder-[#F6F1E8]/35 focus:outline-none uppercase"
            />
          </div>

          {/* Exact Duplicate Block */}
          {hasExactDuplicate && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-400/35 space-y-3">
              <div className="flex items-center gap-2 text-xs font-semibold text-rose-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Product already exists — duplicate entries are blocked.</span>
              </div>
              <div className="space-y-2">
                {exactMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex items-center justify-between gap-3 p-2.5 rounded-xl bg-[#0D0315]/90 border border-rose-400/20"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <img
                        src={assetUrl(match.image)}
                        alt={match.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0 bg-[#1A0A26]"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-[#F6F1E8] truncate">{match.name}</div>
                        <div className="text-[11px] text-[#E5C99B]/80 font-mono">
                          {match.sku} · {getCategoryName(match.category)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditExisting(match)}
                      className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#E5C99B]/15 hover:bg-[#E5C99B]/25 border border-[#E5C99B]/35 text-[11px] font-semibold text-[#E5C99B] cursor-pointer"
                    >
                      <Pencil className="w-3 h-3" />
                      <span>Edit Existing</span>
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Similar Advisory Matches */}
          {!hasExactDuplicate && similarMatches.length > 0 && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-400/30 space-y-2.5">
              <div className="flex items-center gap-2 text-xs font-semibold text-amber-200">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>Similar existing items found (verify before continuing):</span>
              </div>
              <div className="space-y-2 max-h-36 overflow-y-auto">
                {similarMatches.map((match) => (
                  <div
                    key={match.id}
                    className="flex items-center justify-between gap-3 p-2 rounded-lg bg-[#0D0315]/80 border border-amber-400/20"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={assetUrl(match.image)}
                        alt={match.name}
                        className="w-9 h-9 rounded-md object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="text-xs font-medium text-[#F6F1E8] truncate">{match.name}</div>
                        <div className="text-[10px] text-[#E5C99B]/75 font-mono">
                          {match.sku} · {getCategoryName(match.category)}
                        </div>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onEditExisting(match)}
                      className="shrink-0 text-[11px] text-[#E5C99B] hover:underline cursor-pointer"
                    >
                      Edit
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Clear Status when typed and no matches */}
          {!hasExactDuplicate && similarMatches.length === 0 && (name.trim().length >= 2 || sku.trim().length >= 2) && (
            <div className="flex items-center gap-2 px-3.5 py-2.5 rounded-xl bg-emerald-500/10 border border-emerald-400/25 text-xs text-emerald-300">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>No duplicate found. Ready to open the Add Product form.</span>
            </div>
          )}

          <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E5C99B]/15">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#E5C99B]/25 text-xs font-semibold text-[#F6F1E8]/80 hover:bg-[#1E0B2D] cursor-pointer"
            >
              Cancel
            </button>

            {!hasExactDuplicate && serverResult && similarMatches.length > 0 ? (
              <button
                type="button"
                onClick={() =>
                  onProceedToAdd({
                    name: name.trim(),
                    sku: sku.trim(),
                    category: defaultCategory,
                  })
                }
                className="px-5 py-2.5 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] text-[#120719] text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-2 cursor-pointer"
              >
                <span>Proceed to Add Form</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="submit"
                disabled={checking || hasExactDuplicate}
                className="px-5 py-2.5 rounded-xl bg-[#E5C99B] hover:bg-[#F2DFBE] disabled:opacity-45 text-[#120719] text-xs font-bold uppercase tracking-[0.12em] inline-flex items-center gap-2 cursor-pointer"
              >
                <span>{checking ? 'Checking...' : 'Check & Continue'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
}
