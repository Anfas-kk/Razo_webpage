import React, { useState, useEffect, useCallback } from 'react';
import { Loader2, CheckCircle2, AlertCircle } from 'lucide-react';
import { useCatalog } from '../../context/CatalogContext';
import { apiRequest } from '../../utils/adminApi';
import AdminLogin from './AdminLogin';
import AdminLayout from './AdminLayout';
import AdminDashboard from './AdminDashboard';
import AdminProductsPage from './AdminProductsPage';
import AdminCategoryProductsPage from './AdminCategoryProductsPage';
import AdminHistoryPage from './AdminHistoryPage';
import CategoryModal from './CategoryModal';
import DuplicateCheckModal from './DuplicateCheckModal';
import ProductFormModal from './ProductFormModal';
import ProductPreviewModal from './ProductPreviewModal';
import ConfirmModal from './ConfirmModal';

export default function AdminPanel({ onBackToSite }) {
  const { rawCatalog, applyCatalogUpdate, lastSyncedAt, isSyncing } = useCatalog();
  const categories = rawCatalog.CATEGORIES || [];
  const products = rawCatalog.PRODUCTS || [];

  const [checkingSession, setCheckingSession] = useState(true);
  const [adminUser, setAdminUser] = useState(null);

  // Admin sub-navigation: 'dashboard' | 'products' | 'category'
  const [adminView, setAdminView] = useState('dashboard');
  const [selectedCategoryId, setSelectedCategoryId] = useState(null);

  // Modals state
  const [categoryModal, setCategoryModal] = useState({ open: false, category: null });
  const [duplicateModal, setDuplicateModal] = useState({ open: false, defaultCategory: '' });
  const [productFormModal, setProductFormModal] = useState({ open: false, product: null, prefill: null });
  const [previewProduct, setPreviewProduct] = useState(null);
  const [confirmDialog, setConfirmDialog] = useState({ open: false, type: null, item: null });

  const [toast, setToast] = useState(null);

  const showToast = useCallback((message, tone = 'success') => {
    setToast({ message, tone });
    setTimeout(() => setToast(null), 3500);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const res = await apiRequest('api/admin/session');
        if (active && res?.authenticated) {
          setAdminUser(res.admin);
        }
      } catch {
        // Not authenticated
      } finally {
        if (active) setCheckingSession(false);
      }
    })();
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    try {
      await apiRequest('api/admin/logout', { method: 'POST' });
    } catch {
      // Ignore network errors on logout
    }
    setAdminUser(null);
    setAdminView('dashboard');
    setSelectedCategoryId(null);
  };

  const handleCatalogSaved = (nextCatalog, message) => {
    if (nextCatalog) {
      applyCatalogUpdate(nextCatalog);
    }
    if (message) {
      showToast(message, 'success');
    }
  };

  const handleOpenCategoryPage = (catId) => {
    setSelectedCategoryId(catId);
    setAdminView('category');
  };

  const handleOpenAddProduct = (defaultCategory = '') => {
    const fallbackCat = defaultCategory || categories[0]?.id || '';
    setDuplicateModal({ open: true, defaultCategory: fallbackCat });
  };

  const handleConfirmDelete = async ({ mode, reassignTo }) => {
    const { type, item } = confirmDialog;
    if (!item) return;

    try {
      if (type === 'product') {
        const res = await apiRequest(`api/products/${encodeURIComponent(item.id)}`, {
          method: 'DELETE',
        });
        handleCatalogSaved(res.catalog, `Deleted "${item.name}".`);
      } else if (type === 'category') {
        const res = await apiRequest(`api/categories/${encodeURIComponent(item.id)}`, {
          method: 'DELETE',
          body: { mode, reassignTo },
        });
        if (adminView === 'category' && selectedCategoryId === item.id) {
          setAdminView('products');
          setSelectedCategoryId(null);
        }
        handleCatalogSaved(res.catalog, `Deleted category "${item.name}".`);
      }
      setConfirmDialog({ open: false, type: null, item: null });
    } catch (err) {
      showToast(err.message || 'Delete operation failed.', 'error');
    }
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen bg-[#0D0315] text-[#E5C99B] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-7 h-7 animate-spin" />
        <span className="text-xs uppercase tracking-[0.2em]">Verifying Admin Session...</span>
      </div>
    );
  }

  if (!adminUser) {
    return (
      <AdminLogin
        onLoginSuccess={(user) => {
          setAdminUser(user);
          showToast('Welcome back to RAZO Atelier Admin.');
        }}
        onBackToSite={onBackToSite}
      />
    );
  }

  const activeCategoryObj = categories.find((c) => c.id === selectedCategoryId) || null;
  const sidebarTab =
    adminView === 'dashboard'
      ? 'dashboard'
      : adminView === 'history'
        ? 'history'
        : 'products';

  const pageTitle =
    adminView === 'dashboard'
      ? 'Dashboard'
      : adminView === 'history'
        ? 'History Log'
        : adminView === 'category' && activeCategoryObj
          ? activeCategoryObj.name
          : 'Products Management';

  const pageSubtitle =
    adminView === 'dashboard'
      ? 'RAZO Diamonds Catalogue Overview'
      : adminView === 'history'
        ? 'Audit trail of catalogue changes with date & time'
        : adminView === 'category' && activeCategoryObj
          ? `Category Product Listing · ${products.filter((p) => p.category === activeCategoryObj.id).length} items`
          : 'Manage categories, jewellery creations, and showcase imagery';

  return (
    <>
      {toast && (
        <div
          className={`fixed bottom-6 right-6 z-[60] px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-xl flex items-center gap-2.5 text-xs font-semibold ${
            toast.tone === 'error'
              ? 'bg-rose-950/95 border-rose-400/40 text-rose-100'
              : 'bg-[#1A0A26]/95 border-[#E5C99B]/50 text-[#E5C99B]'
          }`}
        >
          {toast.tone === 'error' ? (
            <AlertCircle className="w-4 h-4 shrink-0" />
          ) : (
            <CheckCircle2 className="w-4 h-4 shrink-0" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      <AdminLayout
        activeTab={sidebarTab}
        onNavigateTab={(tab) => {
          setAdminView(tab);
          if (tab !== 'category') setSelectedCategoryId(null);
        }}
        pageTitle={pageTitle}
        pageSubtitle={pageSubtitle}
        adminUser={adminUser}
        onLogout={handleLogout}
        onBackToSite={onBackToSite}
        lastSyncedAt={lastSyncedAt}
        isSyncing={isSyncing}
      >
        {adminView === 'dashboard' && (
          <AdminDashboard
            categories={categories}
            products={products}
            onOpenCategoryPage={handleOpenCategoryPage}
            onNavigateProducts={() => setAdminView('products')}
            onAddCategory={() => setCategoryModal({ open: true, category: null })}
            onAddProduct={() => handleOpenAddProduct()}
            onEditProduct={(prod) => setProductFormModal({ open: true, product: prod, prefill: null })}
            onPreviewProduct={(prod) => setPreviewProduct(prod)}
            onDeleteProduct={(prod) => setConfirmDialog({ open: true, type: 'product', item: prod })}
          />
        )}

        {adminView === 'products' && (
          <AdminProductsPage
            categories={categories}
            products={products}
            onOpenCategoryPage={handleOpenCategoryPage}
            onAddCategory={() => setCategoryModal({ open: true, category: null })}
            onEditCategory={(cat) => setCategoryModal({ open: true, category: cat })}
            onDeleteCategory={(cat) => setConfirmDialog({ open: true, type: 'category', item: cat })}
            onAddProduct={() => handleOpenAddProduct()}
            onEditProduct={(prod) => setProductFormModal({ open: true, product: prod, prefill: null })}
            onPreviewProduct={(prod) => setPreviewProduct(prod)}
            onDeleteProduct={(prod) => setConfirmDialog({ open: true, type: 'product', item: prod })}
          />
        )}

        {adminView === 'category' && activeCategoryObj && (
          <AdminCategoryProductsPage
            category={activeCategoryObj}
            products={products}
            onBack={() => {
              setAdminView('products');
              setSelectedCategoryId(null);
            }}
            onAddItem={(catId) => handleOpenAddProduct(catId)}
            onEditCategory={(cat) => setCategoryModal({ open: true, category: cat })}
            onDeleteCategory={(cat) => setConfirmDialog({ open: true, type: 'category', item: cat })}
            onEditProduct={(prod) => setProductFormModal({ open: true, product: prod, prefill: null })}
            onPreviewProduct={(prod) => setPreviewProduct(prod)}
            onDeleteProduct={(prod) => setConfirmDialog({ open: true, type: 'product', item: prod })}
          />
        )}

        {adminView === 'history' && (
          <AdminHistoryPage syncVersion={lastSyncedAt} />
        )}
      </AdminLayout>

      {/* Modals */}
      <CategoryModal
        isOpen={categoryModal.open}
        editingCategory={categoryModal.category}
        onSuccess={handleCatalogSaved}
        onClose={() => setCategoryModal({ open: false, category: null })}
      />

      <DuplicateCheckModal
        isOpen={duplicateModal.open}
        products={products}
        categories={categories}
        defaultCategory={duplicateModal.defaultCategory}
        onProceedToAdd={(prefill) => {
          setDuplicateModal({ open: false, defaultCategory: '' });
          setProductFormModal({ open: true, product: null, prefill });
        }}
        onEditExisting={(existingProd) => {
          setDuplicateModal({ open: false, defaultCategory: '' });
          setProductFormModal({ open: true, product: existingProd, prefill: null });
        }}
        onClose={() => setDuplicateModal({ open: false, defaultCategory: '' })}
      />

      <ProductFormModal
        isOpen={productFormModal.open}
        editingProduct={productFormModal.product}
        initialPrefill={productFormModal.prefill}
        categories={categories}
        onSuccess={handleCatalogSaved}
        onClose={() => setProductFormModal({ open: false, product: null, prefill: null })}
      />

      <ProductPreviewModal
        product={previewProduct}
        categoryName={categories.find((c) => c.id === previewProduct?.category)?.name || previewProduct?.category}
        onEdit={(prod) => setProductFormModal({ open: true, product: prod, prefill: null })}
        onClose={() => setPreviewProduct(null)}
      />

      <ConfirmModal
        isOpen={confirmDialog.open}
        title={confirmDialog.type === 'category' ? 'Delete Category' : 'Delete Product'}
        message={
          confirmDialog.type === 'category'
            ? `Are you sure you want to remove "${confirmDialog.item?.name}"?`
            : `Are you sure you want to permanently remove "${confirmDialog.item?.name}" (SKU: ${confirmDialog.item?.sku}) from the catalogue?`
        }
        confirmLabel={confirmDialog.type === 'category' ? 'Delete Category' : 'Delete Product'}
        categories={categories}
        deletingCategoryId={confirmDialog.type === 'category' ? confirmDialog.item?.id : null}
        affectedCount={
          confirmDialog.type === 'category'
            ? products.filter((p) => p.category === confirmDialog.item?.id).length
            : 0
        }
        onConfirm={handleConfirmDelete}
        onClose={() => setConfirmDialog({ open: false, type: null, item: null })}
      />
    </>
  );
}
