import React, { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import initialRawCatalog from '../data/products.json';
import { resolveCatalog } from '../data/products';
import { apiUrl } from '../utils/adminApi';

const CatalogContext = createContext(null);

const SYNC_CHANNEL = 'razo-catalog-sync';
const SYNC_STORAGE_KEY = 'razo_catalog_sync_ts';

export function CatalogProvider({ children }) {
  const [rawCatalog, setRawCatalog] = useState(initialRawCatalog);
  const [lastSyncedAt, setLastSyncedAt] = useState(() => Date.now());
  const [isSyncing, setIsSyncing] = useState(false);

  const catalog = useMemo(() => resolveCatalog(rawCatalog), [rawCatalog]);

  const refreshCatalog = useCallback(async () => {
    setIsSyncing(true);
    try {
      const res = await fetch(apiUrl('api/catalog'), {
        cache: 'no-store',
        credentials: 'include',
      });
      if (res.ok) {
        const contentType = res.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const data = await res.json();
          if (data && Array.isArray(data.CATEGORIES) && Array.isArray(data.PRODUCTS)) {
            setRawCatalog(data);
            setLastSyncedAt(Date.now());
            return data;
          }
        }
      }
    } catch {
      // Static build / offline fallback gracefully keeps bundled catalog
    } finally {
      setIsSyncing(false);
    }
    return null;
  }, []);

  const broadcastCatalogChange = useCallback(() => {
    try {
      if (typeof BroadcastChannel !== 'undefined') {
        const ch = new BroadcastChannel(SYNC_CHANNEL);
        ch.postMessage({ type: 'catalog-updated', timestamp: Date.now() });
        ch.close();
      }
      localStorage.setItem(SYNC_STORAGE_KEY, String(Date.now()));
    } catch {
      // Ignore storage/channel restrictions
    }
  }, []);

  const applyCatalogUpdate = useCallback((nextRawCatalog) => {
    if (nextRawCatalog && Array.isArray(nextRawCatalog.CATEGORIES) && Array.isArray(nextRawCatalog.PRODUCTS)) {
      setRawCatalog(nextRawCatalog);
      setLastSyncedAt(Date.now());
      broadcastCatalogChange();
    }
  }, [broadcastCatalogChange]);

  useEffect(() => {
    refreshCatalog();

    let channel = null;
    if (typeof BroadcastChannel !== 'undefined') {
      channel = new BroadcastChannel(SYNC_CHANNEL);
      channel.onmessage = (event) => {
        if (event.data?.type === 'catalog-updated') {
          refreshCatalog();
        }
      };
    }

    const handleStorage = (e) => {
      if (e.key === SYNC_STORAGE_KEY) {
        refreshCatalog();
      }
    };

    const handleFocus = () => {
      refreshCatalog();
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('focus', handleFocus);

    return () => {
      if (channel) channel.close();
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('focus', handleFocus);
    };
  }, [refreshCatalog]);

  const value = useMemo(() => ({
    rawCatalog,
    categories: catalog.CATEGORIES,
    products: catalog.PRODUCTS,
    brandInfo: catalog.BRAND_INFO,
    brandPromises: catalog.BRAND_PROMISES,
    lastSyncedAt,
    isSyncing,
    refreshCatalog,
    applyCatalogUpdate,
  }), [rawCatalog, catalog, lastSyncedAt, isSyncing, refreshCatalog, applyCatalogUpdate]);

  return (
    <CatalogContext.Provider value={value}>
      {children}
    </CatalogContext.Provider>
  );
}

export function useCatalog() {
  const ctx = useContext(CatalogContext);
  if (!ctx) {
    throw new Error('useCatalog must be used within a CatalogProvider');
  }
  return ctx;
}
