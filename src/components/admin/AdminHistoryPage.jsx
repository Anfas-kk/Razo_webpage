import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  History,
  Search,
  RefreshCw,
  PlusCircle,
  Pencil,
  Trash2,
  X,
  Calendar,
  Clock,
  Loader2,
} from 'lucide-react';
import { apiRequest } from '../../utils/adminApi';

const ACTION_STYLES = {
  create: {
    label: 'Added',
    badgeClass: 'bg-emerald-500/12 border-emerald-400/30 text-emerald-300',
    icon: PlusCircle,
  },
  update: {
    label: 'Updated',
    badgeClass: 'bg-[#E5C99B]/15 border-[#E5C99B]/35 text-[#E5C99B]',
    icon: Pencil,
  },
  delete: {
    label: 'Deleted',
    badgeClass: 'bg-rose-500/12 border-rose-400/30 text-rose-300',
    icon: Trash2,
  },
};

export default function AdminHistoryPage({ syncVersion }) {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [actionFilter, setActionFilter] = useState('all');
  const [entityFilter, setEntityFilter] = useState('all');

  const fetchHistory = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await apiRequest('api/history');
      setEntries(Array.isArray(res?.history) ? res.history : []);
    } catch (err) {
      setError(err.message || 'Unable to load history log.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchHistory();
  }, [fetchHistory, syncVersion]);

  const filteredEntries = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return entries.filter((item) => {
      if (actionFilter !== 'all' && item.action !== actionFilter) return false;
      if (entityFilter !== 'all' && item.entityType !== entityFilter) return false;
      if (!q) return true;
      return (
        String(item.summary || '').toLowerCase().includes(q) ||
        String(item.details || '').toLowerCase().includes(q) ||
        String(item.entityName || '').toLowerCase().includes(q) ||
        String(item.entityCode || '').toLowerCase().includes(q) ||
        String(item.adminUser || '').toLowerCase().includes(q)
      );
    });
  }, [entries, searchQuery, actionFilter, entityFilter]);

  const formatDate = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleDateString([], {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (iso) => {
    if (!iso) return '—';
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };

  return (
    <div className="space-y-6">
      {/* Header & Filters */}
      <section className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl p-5 sm:p-6 space-y-4 shadow-lg">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2.5 flex-wrap">
              <h2 className="font-cinzel text-lg sm:text-xl font-semibold text-[#F6F1E8]">
                Activity & Change History
              </h2>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E5C99B]/15 border border-[#E5C99B]/30 text-[11px] font-semibold text-[#E5C99B]">
                {entries.length} {entries.length === 1 ? 'Entry' : 'Entries'}
              </span>
            </div>
            <p className="text-xs text-[#F6F1E8]/60">
              Chronological audit trail of all category and product additions, edits, and deletions with date and time.
            </p>
          </div>

          <button
            type="button"
            onClick={fetchHistory}
            disabled={loading}
            className="self-start md:self-auto px-4 py-2 rounded-xl bg-[#0D0315] hover:bg-[#220E33] border border-[#E5C99B]/30 text-xs font-semibold text-[#E5C99B] inline-flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Log</span>
          </button>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 pt-2 border-t border-[#E5C99B]/15">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#E5C99B]/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by product, category, SKU, or details..."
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

          <select
            value={actionFilter}
            onChange={(e) => setActionFilter(e.target.value)}
            aria-label="Filter by action"
            className="px-3.5 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-xs sm:text-sm text-[#F6F1E8] focus:outline-none cursor-pointer"
          >
            <option value="all">All Actions</option>
            <option value="create">Added</option>
            <option value="update">Updated</option>
            <option value="delete">Deleted</option>
          </select>

          <select
            value={entityFilter}
            onChange={(e) => setEntityFilter(e.target.value)}
            aria-label="Filter by item type"
            className="px-3.5 py-2.5 rounded-xl bg-[#0D0315] border border-[#E5C99B]/25 focus:border-[#E5C99B] text-xs sm:text-sm text-[#F6F1E8] focus:outline-none cursor-pointer"
          >
            <option value="all">All Types</option>
            <option value="product">Products</option>
            <option value="category">Categories</option>
          </select>
        </div>
      </section>

      {error && (
        <div className="px-4 py-3 rounded-xl bg-rose-500/10 border border-rose-400/30 text-xs text-rose-200">
          {error}
        </div>
      )}

      {/* History Log Table */}
      <section className="bg-[#160822] border border-[#E5C99B]/20 rounded-2xl overflow-hidden shadow-xl">
        {loading && entries.length === 0 ? (
          <div className="p-12 flex flex-col items-center justify-center gap-3 text-[#E5C99B]">
            <Loader2 className="w-6 h-6 animate-spin" />
            <span className="text-xs uppercase tracking-wider">Loading history log...</span>
          </div>
        ) : filteredEntries.length === 0 ? (
          <div className="p-12 text-center space-y-2.5">
            <History className="w-8 h-8 text-[#E5C99B]/40 mx-auto" />
            <p className="text-sm text-[#F6F1E8]/70">
              {entries.length === 0
                ? 'No changes recorded yet. Add, edit, or delete a category or product to see history entries here.'
                : 'No history entries match your current filter.'}
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E5C99B]/15 text-[11px] uppercase tracking-[0.15em] text-[#F6F1E8]/55 bg-[#12061B]/60">
                  <th className="py-3.5 px-5 font-semibold">Action</th>
                  <th className="py-3.5 px-4 font-semibold">Type</th>
                  <th className="py-3.5 px-4 font-semibold">Change Details</th>
                  <th className="py-3.5 px-4 font-semibold">Date</th>
                  <th className="py-3.5 px-4 font-semibold">Time</th>
                  <th className="py-3.5 px-5 font-semibold hidden md:table-cell text-right">Changed By</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E5C99B]/10 text-sm">
                {filteredEntries.map((entry) => {
                  const style = ACTION_STYLES[entry.action] || ACTION_STYLES.update;
                  const ActionIcon = style.icon;
                  return (
                    <tr key={entry.id} className="hover:bg-[#1C0A2B]/60 transition-colors">
                      <td className="py-3.5 px-5 whitespace-nowrap">
                        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${style.badgeClass}`}>
                          <ActionIcon className="w-3.5 h-3.5" />
                          <span>{style.label}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap">
                        <span className="px-2.5 py-1 rounded-lg bg-[#0D0315] border border-[#E5C99B]/20 text-xs text-[#F6F1E8]/85 capitalize">
                          {entry.entityType}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        <div className="font-medium text-[#F6F1E8]">{entry.summary}</div>
                        {entry.details && (
                          <div className="text-xs text-[#F6F1E8]/60 mt-0.5">{entry.details}</div>
                        )}
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#F6F1E8]/85">
                        <span className="inline-flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-[#E5C99B]/75" />
                          <span>{formatDate(entry.timestamp)}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-4 whitespace-nowrap text-xs font-mono text-[#E5C99B]">
                        <span className="inline-flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#E5C99B]/75" />
                          <span>{formatTime(entry.timestamp)}</span>
                        </span>
                      </td>
                      <td className="py-3.5 px-5 hidden md:table-cell text-right text-xs text-[#F6F1E8]/65">
                        {entry.adminUser || 'RAZO Admin'}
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
