import React, { useState } from 'react';
import {
  LayoutDashboard,
  Gem,
  History,
  LogOut,
  ExternalLink,
  Menu,
  X,
  RefreshCw,
  ShieldCheck,
} from 'lucide-react';
import { assetUrl } from '../../utils/assetUrl';

export default function AdminLayout({
  activeTab,
  onNavigateTab,
  pageTitle,
  pageSubtitle,
  adminUser,
  onLogout,
  onBackToSite,
  lastSyncedAt,
  isSyncing,
  children,
}) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'products', label: 'Products', icon: Gem },
    { id: 'history', label: 'History Log', icon: History },
  ];

  const handleSelectNav = (tabId) => {
    onNavigateTab(tabId);
    setSidebarOpen(false);
  };

  const formattedSyncTime = lastSyncedAt
    ? new Date(lastSyncedAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    : 'Synced';

  const SidebarContent = (
    <div className="flex flex-col h-full bg-[#12061B] border-r border-[#E5C99B]/15 text-[#F6F1E8]">
      {/* Brand Logo */}
      <div className="px-6 py-5 border-b border-[#E5C99B]/15 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={assetUrl('/assets/razo_logo_transparent.webp')}
            alt="RAZO DIAMONDS"
            className="h-8 w-auto object-contain"
          />
          <div className="text-[10px] uppercase tracking-[0.18em] text-[#F6F1E8]/50">
            Admin Studio
          </div>
        </div>
        <button
          type="button"
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden p-1.5 rounded-lg text-[#F6F1E8]/60 hover:text-[#E5C99B] cursor-pointer"
          aria-label="Close sidebar"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Navigation Links */}
      <nav className="flex-1 px-4 py-6 space-y-1.5" aria-label="Admin Navigation">
        <div className="px-3 pb-2 text-[10px] uppercase tracking-[0.22em] text-[#F6F1E8]/40 font-semibold">
          Catalogue Menu
        </div>
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              type="button"
              onClick={() => handleSelectNav(item.id)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-all cursor-pointer ${isActive
                  ? 'bg-[#E5C99B] text-[#120719] shadow-[0_6px_20px_rgba(229,201,155,0.22)] font-semibold'
                  : 'text-[#F6F1E8]/75 hover:text-[#E5C99B] hover:bg-[#1E0B2D]'
                }`}
            >
              <Icon className="w-4 h-4 shrink-0" />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {/* Bottom Actions */}
      <div className="p-4 border-t border-[#E5C99B]/15 space-y-2">
        <button
          type="button"
          onClick={onBackToSite}
          className="w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-[#1A0A26] hover:bg-[#240E35] border border-[#E5C99B]/20 text-xs font-medium text-[#E5C99B] transition-colors cursor-pointer"
        >
          <span>View Public Website</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-xs font-medium text-rose-300/90 hover:text-rose-200 hover:bg-rose-500/10 transition-colors cursor-pointer"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0D0315] text-[#F6F1E8] flex">
      {/* Desktop Left Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {SidebarContent}
      </aside>

      {/* Mobile Sidebar Drawer */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setSidebarOpen(false)}
          />
          <aside className="relative z-10 w-64 max-w-[80vw] h-full shadow-2xl">
            {SidebarContent}
          </aside>
        </div>
      )}

      {/* Right Main Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 h-16 sm:h-[72px] bg-[#12061B]/95 backdrop-blur-md border-b border-[#E5C99B]/15 px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg bg-[#1A0A26] border border-[#E5C99B]/20 text-[#E5C99B] cursor-pointer"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <h1 className="font-cinzel text-base sm:text-xl font-semibold text-[#F6F1E8] tracking-[0.04em] truncate">
                {pageTitle}
              </h1>
              {pageSubtitle && (
                <p className="text-[11px] text-[#F6F1E8]/55 truncate hidden sm:block">
                  {pageSubtitle}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-3 shrink-0">
            <div className="hidden md:flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#1A0A26] border border-[#E5C99B]/15 text-[11px] text-[#F6F1E8]/70">
              <RefreshCw className={`w-3.5 h-3.5 text-[#E5C99B] ${isSyncing ? 'animate-spin' : ''}`} />
              <span>JSON Synced · {formattedSyncTime}</span>
            </div>

            <div className="flex items-center gap-2.5 pl-2 sm:pl-3 border-l border-[#E5C99B]/15">
              <div className="w-8 h-8 rounded-full bg-[#E5C99B]/15 border border-[#E5C99B]/40 flex items-center justify-center text-[#E5C99B]">
                <ShieldCheck className="w-4 h-4" />
              </div>
              <div className="hidden sm:block text-left leading-tight">
                <div className="text-xs font-semibold text-[#F6F1E8]">
                  {adminUser?.name || 'RAZO Admin'}
                </div>
                <div className="text-[10px] text-[#E5C99B]/75">
                  {adminUser?.username || 'Authorized'}
                </div>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-[1440px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
