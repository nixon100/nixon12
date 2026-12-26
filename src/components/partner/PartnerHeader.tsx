import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Bell,
  Plus,
  Calendar,
  Menu,
  ExternalLink,
  CheckCircle2,
  AlertTriangle,
  TrendingUp,
  ChevronDown,
  X,
  Crown,
  LogOut,
  ShoppingBag,
  FileText,
} from 'lucide-react';
import { PartnerNavTab, DateRangeOption, VendorNotification, AuthUser } from '../../types';

interface PartnerHeaderProps {
  currentTab: PartnerNavTab;
  onOpenMobileMenu: () => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
  dateRange: DateRangeOption;
  onDateRangeChange: (range: DateRangeOption) => void;
  notifications: VendorNotification[];
  onMarkNotificationRead: (id: string) => void;
  onOpenAddProduct: () => void;
  onSwitchToStore: () => void;
  onOpenDocsModal?: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
}

export const PartnerHeader: React.FC<PartnerHeaderProps> = ({
  currentTab,
  onOpenMobileMenu,
  searchQuery,
  onSearchChange,
  dateRange,
  onDateRangeChange,
  notifications,
  onMarkNotificationRead,
  onOpenAddProduct,
  onSwitchToStore,
  onOpenDocsModal,
  currentUser,
  onLogout,
}) => {
  const [isNotifOpen, setIsNotifOpen] = useState(false);
  const [isDateMenuOpen, setIsDateMenuOpen] = useState(false);
  const notifRef = useRef<HTMLDivElement>(null);
  const dateRef = useRef<HTMLDivElement>(null);

  const unreadCount = notifications.filter((n) => !n.read).length;

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) {
        setIsNotifOpen(false);
      }
      if (dateRef.current && !dateRef.current.contains(e.target as Node)) {
        setIsDateMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const titles: Record<PartnerNavTab, { num: string; title: string; subtitle: string }> = {
    overview: {
      num: '01',
      title: 'Dashboard Overview',
      subtitle: 'Real-time sales, order streams & mill production status',
    },
    products: {
      num: '02',
      title: 'Products Catalog',
      subtitle: 'Manage 30 apparel styles, fabric specs & size inventory',
    },
    orders: {
      num: '03',
      title: 'Orders & Shipments',
      subtitle: 'Active customer orders across Indian metro hubs',
    },
    analytics: {
      num: '04',
      title: 'Sales, Returns & Profit Ledger',
      subtitle: 'Category-level unit economics, sales dates & net profit',
    },
    settlement: {
      num: '05',
      title: 'Settlement & Payouts',
      subtitle: 'Weekly remittances, GST invoice logs & SME bank ledger',
    },
    settings: {
      num: '06',
      title: 'Mill Settings',
      subtitle: 'Tiruppur warehouse addresses, BlueDart APIs & preferences',
    },
  };

  const dateOptions: { id: DateRangeOption; label: string }[] = [
    { id: '7days', label: 'Last 7 Days' },
    { id: '30days', label: 'Last 30 Days' },
    { id: 'quarter', label: 'This Quarter' },
    { id: 'ytd', label: 'Year to Date' },
  ];

  const currentDateLabel =
    dateOptions.find((d) => d.id === dateRange)?.label || 'Last 30 Days';

  return (
    <header className="sticky top-0 z-20 bg-white/95 backdrop-blur-md border-b border-[#dcdcdc]">
      <div className="px-4 sm:px-6 lg:px-8 py-3.5 flex items-center justify-between gap-4">
        {/* Left: Mobile hamburger & Numbered Section Title */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenMobileMenu}
            className="md:hidden p-2 text-[#111111] hover:bg-[#f5f5f5] border border-[#dcdcdc]"
            aria-label="Open sidebar"
          >
            <Menu size={18} />
          </button>

          <div>
            <h1 className="text-base sm:text-lg font-bold text-[#111111] leading-tight tracking-tight">
              <span className="text-[#000e8a] mr-1.5 tabular-nums">{titles[currentTab]?.num}</span>
              {titles[currentTab]?.title}
            </h1>
            <p className="text-[11px] text-[#5e5e5e] hidden sm:block">
              {titles[currentTab]?.subtitle}
            </p>
          </div>
        </div>

        {/* Center: Clean Search Bar */}
        <div className="hidden lg:flex flex-1 max-w-md mx-4">
          <div className="relative w-full">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#5e5e5e]" />
            <input
              type="text"
              placeholder="Search SKUs, styles, orders, fabrics..."
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              className="w-full pl-9 pr-8 py-2 text-xs bg-[#f5f5f5] focus:bg-white border border-[#dcdcdc] focus:outline-none focus:border-[#111111] transition-colors text-[#111111] placeholder-[#8a8a8a]"
            />
            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#5e5e5e] hover:text-[#111111] cursor-pointer"
              >
                <X size={14} />
              </button>
            )}
          </div>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          {/* Date Range Dropdown */}
          <div className="relative" ref={dateRef}>
            <button
              onClick={() => setIsDateMenuOpen(!isDateMenuOpen)}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-[#111111] bg-[#f5f5f5] hover:bg-[#ececec] border border-[#dcdcdc] transition-colors cursor-pointer"
            >
              <Calendar size={13} className="text-[#5e5e5e]" />
              <span>{currentDateLabel}</span>
              <ChevronDown size={13} className="text-[#5e5e5e] ml-0.5" />
            </button>

            {isDateMenuOpen && (
              <div className="absolute right-0 mt-1.5 w-40 bg-white border border-[#dcdcdc] z-40 py-1 text-xs">
                {dateOptions.map((opt) => (
                  <button
                    key={opt.id}
                    onClick={() => {
                      onDateRangeChange(opt.id);
                      setIsDateMenuOpen(false);
                    }}
                    className={`w-full text-left px-3 py-2 transition-colors cursor-pointer ${
                      dateRange === opt.id
                        ? 'bg-[#f5f5f5] text-[#000e8a] font-semibold'
                        : 'text-[#111111] hover:bg-[#f5f5f5]'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Docs Button */}
          <button
            onClick={onOpenDocsModal}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111111] bg-[#000e8a]/15 hover:bg-[#000e8a]/25 border border-[#000e8a]/60 transition-colors cursor-pointer"
            title="Download PDF & View Recent Changes"
          >
            <FileText size={13} className="text-[#000e8a]" />
            <span>Report</span>
          </button>

          {/* Switch to Storefront Button */}
          <button
            onClick={onSwitchToStore}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111111] bg-[#f5f5f5] hover:bg-[#111111] hover:text-white border border-[#dcdcdc] transition-colors cursor-pointer"
            title="Preview customer-facing e-commerce storefront"
          >
            <ExternalLink size={13} />
            <span className="hidden sm:inline">Customer Store</span>
          </button>

          {/* Notification Center */}
          <div className="relative" ref={notifRef}>
            <button
              onClick={() => setIsNotifOpen(!isNotifOpen)}
              className="relative p-2 text-[#111111] hover:bg-[#f5f5f5] border border-transparent hover:border-[#dcdcdc] transition-colors cursor-pointer"
              aria-label="View notifications"
            >
              <Bell size={17} />
              {unreadCount > 0 && (
                <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-[#000e8a]" />
              )}
            </button>

            {isNotifOpen && (
              <div className="absolute right-0 mt-2 w-80 sm:w-96 bg-white border border-[#dcdcdc] z-50 overflow-hidden text-xs">
                <div className="p-3.5 border-b border-[#dcdcdc] flex items-center justify-between bg-[#f5f5f5]">
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-[#111111]">Notifications</span>
                    <span className="bg-[#111111] text-white font-bold px-1.5 py-0.5 text-[10px]">
                      {unreadCount} new
                    </span>
                  </div>
                  <span className="text-[11px] text-[#5e5e5e]">Tiruppur Hub Dispatch</span>
                </div>

                <div className="max-h-80 overflow-y-auto divide-y divide-[#dcdcdc]">
                  {notifications.map((n) => (
                    <div
                      key={n.id}
                      onClick={() => onMarkNotificationRead(n.id)}
                      className={`p-3.5 hover:bg-[#f5f5f5] transition-colors cursor-pointer flex gap-3 ${
                        !n.read ? 'bg-[#f0f1f3]/20' : ''
                      }`}
                    >
                      <div className="mt-0.5 shrink-0">
                        {n.type === 'stock' ? (
                          <AlertTriangle size={15} className="text-[#000e8a]" />
                        ) : n.type === 'order' ? (
                          <TrendingUp size={15} className="text-[#000e8a]" />
                        ) : (
                          <CheckCircle2 size={15} className="text-[#111111]" />
                        )}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center justify-between mb-0.5">
                          <p className="font-semibold text-[#111111] truncate">{n.title}</p>
                          <span className="text-[10px] text-[#5e5e5e] shrink-0 ml-2">
                            {n.timestamp}
                          </span>
                        </div>
                        <p className="text-[11px] text-[#5e5e5e] leading-snug line-clamp-2">
                          {n.message}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Primary CTA: Add Product */}
          <button
            onClick={onOpenAddProduct}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-[#111111] hover:bg-[#000e8a] text-white text-xs font-semibold uppercase tracking-[0.08em] transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Product</span>
          </button>

          {/* Admin Info */}
          <div className="hidden lg:flex items-center gap-2 pl-2 border-l border-[#dcdcdc]">
            <div className="flex items-center gap-1.5 px-2.5 py-1.5 bg-[#f5f5f5] border border-[#dcdcdc] text-xs font-bold text-[#111111]">
              <Crown size={12} className="text-[#000e8a]" />
              <span>@{currentUser?.username || 'admin'}</span>
            </div>

            <button
              onClick={onSwitchToStore}
              className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#5e5e5e] hover:text-[#111111] hover:bg-[#f5f5f5] transition-colors cursor-pointer"
              title="Return to Customer Storefront"
            >
              <ShoppingBag size={13} />
              <span>Store</span>
            </button>

            {onLogout && (
              <button
                onClick={onLogout}
                className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold text-[#000e8a] hover:bg-[#f5f5f5] transition-colors cursor-pointer"
                title="Logout of Admin Portal"
              >
                <LogOut size={13} />
                <span>Logout</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};
