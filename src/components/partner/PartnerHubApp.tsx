import React, { useState, useEffect } from 'react';
import { PartnerSidebar } from './PartnerSidebar';
import { PartnerHeader } from './PartnerHeader';
import { OverviewTab } from './OverviewTab';
import { ProductsCatalogTab } from './ProductsCatalogTab';
import { OrdersShipmentsTab } from './OrdersShipmentsTab';
import { SettlementTab } from './SettlementTab';
import { SettingsTab } from './SettingsTab';
import { AddEditProductModal } from './AddEditProductModal';
import { SizeMatrixModal } from './SizeMatrixModal';
import { ShippingLabelModal } from './ShippingLabelModal';
import { ExcelImportModal } from './ExcelImportModal';
import { FolderUploadModal } from './FolderUploadModal';
import { ProductProfitAnalyticsTab } from './ProductProfitAnalyticsTab';
import { ProductFinancialDetailModal } from './ProductFinancialDetailModal';
import { 
  PartnerNavTab, 
  DateRangeOption, 
  VendorProduct, 
  VendorOrder, 
  VendorNotification, 
  OrderFulfillmentStatus,
  AuthUser
} from '../../types';
import { 
  initialVendorProducts, 
  initialVendorOrders, 
  initialVendorNotifications
} from '../../data/vendorData';
import { CheckCircle2 } from 'lucide-react';
import { upsertProduct, fetchProducts } from '../../services/api';

interface PartnerHubAppProps {
  onSwitchToStore: () => void;
  currentUser?: AuthUser | null;
  onLogout?: () => void;
  onProductSaved?: (product: VendorProduct) => void;
}

export const PartnerHubApp: React.FC<PartnerHubAppProps> = ({ 
  onSwitchToStore,
  currentUser,
  onLogout,
  onProductSaved
}) => {
  // Navigation & UI States
  const [currentTab, setCurrentTab] = useState<PartnerNavTab>('overview');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [dateRange, setDateRange] = useState<DateRangeOption>('30days');

  // Business Data States
  const [products, setProducts] = useState<VendorProduct[]>(initialVendorProducts);
  const [orders, setOrders] = useState<VendorOrder[]>(initialVendorOrders);
  const [notifications, setNotifications] = useState<VendorNotification[]>(initialVendorNotifications);

  // Sync live products from MongoDB
  useEffect(() => {
    fetchProducts().then((liveProducts) => {
      if (liveProducts && liveProducts.length > 0) {
        setProducts(liveProducts as VendorProduct[]);
      }
    }).catch(console.warn);
  }, []);

  // Modals
  const [isAddEditModalOpen, setIsAddEditModalOpen] = useState(false);
  const [productToEdit, setProductToEdit] = useState<VendorProduct | null>(null);
  const [isExcelImportOpen, setIsExcelImportOpen] = useState(false);
  const [isFolderUploadOpen, setIsFolderUploadOpen] = useState(false);
  const [isSizeMatrixOpen, setIsSizeMatrixOpen] = useState(false);
  const [sizeMatrixProduct, setSizeMatrixProduct] = useState<VendorProduct | null>(null);
  const [isShippingLabelOpen, setIsShippingLabelOpen] = useState(false);
  const [activeLabelOrder, setActiveLabelOrder] = useState<VendorOrder | null>(null);
  const [financialDetailProduct, setFinancialDetailProduct] = useState<VendorProduct | null>(null);
  const [isFinancialModalOpen, setIsFinancialModalOpen] = useState(false);

  const handleOpenProductFinancials = (prod: VendorProduct) => {
    setFinancialDetailProduct(prod);
    setIsFinancialModalOpen(true);
  };

  // Toast feedback
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  };

  // Notification action
  const markNotificationRead = (id: string) => {
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
  };

  // Product CRUD
  const handleSaveProduct = (updatedProduct: VendorProduct) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === updatedProduct.id);
      if (exists) {
        return prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p));
      } else {
        return [updatedProduct, ...prev];
      }
    });

    // Persist to MongoDB backend & sync with store
    upsertProduct(updatedProduct).catch((err) => console.warn('Product sync notice:', err));
    if (onProductSaved) {
      onProductSaved(updatedProduct);
    }

    if (updatedProduct.status === 'disabled') {
      showToast(`⏸️ "${updatedProduct.title.slice(0, 32)}..." disabled and hidden from customer store.`);
    } else if (updatedProduct.status === 'active') {
      showToast(`🟢 "${updatedProduct.title.slice(0, 32)}..." is now active and live on customer store.`);
    } else {
      showToast(`Style "${updatedProduct.title.slice(0, 32)}..." saved successfully.`);
    }
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    showToast('Style removed from partner catalog.');
  };

  const handleOpenEditProduct = (product: VendorProduct) => {
    setProductToEdit(product);
    setIsAddEditModalOpen(true);
  };

  const handleOpenAddProduct = () => {
    setProductToEdit(null);
    setIsAddEditModalOpen(true);
  };

  const handleExcelImportComplete = (importedProducts: VendorProduct[]) => {
    setProducts((prev) => [...importedProducts, ...prev]);
    if (onProductSaved) {
      importedProducts.forEach((p) => onProductSaved(p));
    }
    showToast(`🎉 Bulk imported ${importedProducts.length} styles from Excel to MongoDB!`);
  };

  // Size Matrix Modal
  const handleOpenSizeMatrix = (product: VendorProduct) => {
    setSizeMatrixProduct(product);
    setIsSizeMatrixOpen(true);
  };

  const handleSaveSizeStock = (productId: string, updatedSizes: Record<string, number>) => {
    const total = Object.values(updatedSizes).reduce((acc, n) => acc + (n || 0), 0);
    setProducts((prev) =>
      prev.map((p) => {
        if (p.id === productId) {
          return {
            ...p,
            sizeStock: updatedSizes,
            stockTotal: total,
          };
        }
        return p;
      })
    );
    showToast('Size-wise inventory matrix successfully saved.');
  };

  // Order Actions
  const handleUpdateOrderStatus = (orderId: string, status: OrderFulfillmentStatus) => {
    setOrders((prev) =>
      prev.map((o) => (o.id === orderId ? { ...o, status } : o))
    );
    const statusText =
      status === 'in_transit'
        ? 'dispatched via BlueDart Express Air'
        : status === 'delivered'
        ? 'marked as delivered'
        : 'updated';
    showToast(`Order ${orderId} ${statusText}.`);
  };

  const handleOpenShippingLabel = (order: VendorOrder) => {
    setActiveLabelOrder(order);
    setIsShippingLabelOpen(true);
  };

  const handleConfirmPrintLabel = () => {
    if (activeLabelOrder) {
      setOrders((prev) =>
        prev.map((o) => (o.id === activeLabelOrder.id ? { ...o, labelGenerated: true } : o))
      );
      showToast(`Shipping label generated for ${activeLabelOrder.id}`);
    }
  };

  // Counts for sidebar badges
  const pendingOrdersCount = orders.filter((o) => o.status === 'pending').length;
  const lowStockCount = products.filter((p) => p.stockTotal > 0 && p.stockTotal < 20).length;

  return (
    <div className="min-h-screen bg-[#FFFFFF] text-[#000000] font-sans flex antialiased">
      
      {/* Sidebar Navigation */}
      <PartnerSidebar
        currentTab={currentTab}
        onSelectTab={setCurrentTab}
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
        pendingOrdersCount={pendingOrdersCount}
        lowStockCount={lowStockCount}
        onSwitchToStore={onSwitchToStore}
        mobileOpen={mobileSidebarOpen}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        
        {/* Sticky Header */}
        <PartnerHeader
          currentTab={currentTab}
          onOpenMobileMenu={() => setMobileSidebarOpen(true)}
          searchQuery={globalSearch}
          onSearchChange={setGlobalSearch}
          dateRange={dateRange}
          onDateRangeChange={setDateRange}
          notifications={notifications}
          onMarkNotificationRead={markNotificationRead}
          onOpenAddProduct={handleOpenAddProduct}
          onSwitchToStore={onSwitchToStore}
          onOpenDocsModal={() => showToast('XAPIC Admin Portal active.')}
          currentUser={currentUser}
          onLogout={onLogout}
        />

        {/* Dynamic Tab Body (Edge-to-Edge Fluid) */}
        <main className="flex-1 w-full px-4 sm:px-8 lg:px-12 py-6">
          {currentTab === 'overview' && (
            <OverviewTab
              products={products}
              orders={orders}
              onNavigateTab={setCurrentTab}
              onOpenShippingLabel={handleOpenShippingLabel}
              onOpenSizeMatrix={handleOpenSizeMatrix}
            />
          )}

          {currentTab === 'products' && (
            <ProductsCatalogTab
              products={products}
              onUpdateProduct={handleSaveProduct}
              onDeleteProduct={handleDeleteProduct}
              onOpenEditProduct={handleOpenEditProduct}
              onOpenAddProduct={handleOpenAddProduct}
              onOpenSizeMatrix={handleOpenSizeMatrix}
              onOpenExcelImport={() => setIsExcelImportOpen(true)}
              onOpenProductDetail={handleOpenProductFinancials}
              onOpenFolderUpload={() => setIsFolderUploadOpen(true)}
            />
          )}

          {currentTab === 'orders' && (
            <OrdersShipmentsTab
              orders={orders}
              onUpdateOrderStatus={handleUpdateOrderStatus}
              onOpenShippingLabel={handleOpenShippingLabel}
            />
          )}

          {currentTab === 'analytics' && (
            <ProductProfitAnalyticsTab
              products={products}
              orders={orders}
              onOpenProductDetail={handleOpenProductFinancials}
            />
          )}

          {currentTab === 'settlement' && (
            <SettlementTab onShowToast={showToast} />
          )}

          {currentTab === 'settings' && (
            <SettingsTab onShowToast={showToast} />
          )}
        </main>
      </div>

      {/* Slide-over & Dialog Modals */}
      <AddEditProductModal
        isOpen={isAddEditModalOpen}
        onClose={() => setIsAddEditModalOpen(false)}
        productToEdit={productToEdit}
        onSaveProduct={handleSaveProduct}
      />

      <ExcelImportModal
        isOpen={isExcelImportOpen}
        onClose={() => setIsExcelImportOpen(false)}
        onImportComplete={handleExcelImportComplete}
      />

      <FolderUploadModal
        isOpen={isFolderUploadOpen}
        onClose={() => setIsFolderUploadOpen(false)}
        onImportComplete={handleExcelImportComplete}
      />

      <SizeMatrixModal
        product={sizeMatrixProduct}
        isOpen={isSizeMatrixOpen}
        onClose={() => setIsSizeMatrixOpen(false)}
        onSaveSizeStock={handleSaveSizeStock}
      />

      <ShippingLabelModal
        order={activeLabelOrder}
        isOpen={isShippingLabelOpen}
        onClose={() => setIsShippingLabelOpen(false)}
        onConfirmPrint={handleConfirmPrintLabel}
      />

      <ProductFinancialDetailModal
        product={financialDetailProduct}
        orders={orders}
        isOpen={isFinancialModalOpen}
        onClose={() => setIsFinancialModalOpen(false)}
      />

      {/* Global Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[#111111] text-white text-xs px-4 py-3 border border-[#111111] flex items-center gap-2.5 animate-in fade-in slide-in-from-bottom-3 duration-200">
          <CheckCircle2 size={16} className="text-[#000e8a] shrink-0" />
          <span className="font-medium">{toastMessage}</span>
        </div>
      )}

    </div>
  );
};
