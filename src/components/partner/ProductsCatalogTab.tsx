import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Filter, 
  ArrowUpDown, 
  Edit3, 
  Layers, 
  Copy, 
  Trash2, 
  Plus, 
  Download, 
  Check, 
  AlertTriangle, 
  XCircle,
  MoreVertical,
  SlidersHorizontal,
  ChevronLeft,
  ChevronRight,
  FileSpreadsheet,
  IndianRupee,
  Eye,
  EyeOff,
  Power,
  TrendingUp,
  FolderUp
} from 'lucide-react';
import { VendorProduct, ProductStatus } from '../../types';
import { getProductSubcategory, SUBCATEGORIES_BY_GENDER } from '../../data/categories';

interface ProductsCatalogTabProps {
  products: VendorProduct[];
  onUpdateProduct: (product: VendorProduct) => void;
  onDeleteProduct: (productId: string) => void;
  onOpenEditProduct: (product: VendorProduct) => void;
  onOpenAddProduct: () => void;
  onOpenSizeMatrix: (product: VendorProduct) => void;
  onOpenExcelImport: () => void;
  onOpenProductDetail?: (product: VendorProduct) => void;
  onOpenFolderUpload?: () => void;
}

export const ProductsCatalogTab: React.FC<ProductsCatalogTabProps> = ({
  products,
  onUpdateProduct,
  onDeleteProduct,
  onOpenEditProduct,
  onOpenAddProduct,
  onOpenSizeMatrix,
  onOpenExcelImport,
  onOpenProductDetail,
  onOpenFolderUpload
}) => {
  const [filterTab, setFilterTab] = useState<'all' | 'active' | 'disabled' | 'low_stock' | 'out_of_stock' | 'drafts'>('all');
  const [categoryFilter, setCategoryFilter] = useState<'all' | 'boys' | 'girls'>('all');
  const [subcategoryFilter, setSubcategoryFilter] = useState<string>('all');
  const [searchLocal, setSearchLocal] = useState('');
  const [sortBy, setSortBy] = useState<'stock-asc' | 'stock-desc' | 'sold-desc' | 'price-desc'>('sold-desc');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;

  // Inline Quick Stock Edit
  const [editingStockId, setEditingStockId] = useState<string | null>(null);
  const [tempStockValue, setTempStockValue] = useState<number>(0);

  // Tab counts
  const countAll = products.length;
  const countActive = products.filter(p => p.status === 'active' || (!p.status && p.status !== 'disabled' && p.status !== 'draft')).length;
  const countDisabled = products.filter(p => p.status === 'disabled' || p.status === 'draft').length;
  const countBoys = products.filter(p => p.category === 'boys').length;
  const countGirls = products.filter(p => p.category === 'girls').length;
  const countLowStock = products.filter(p => p.stockTotal > 0 && p.stockTotal < 20).length;
  const countOutOfStock = products.filter(p => p.stockTotal === 0).length;
  const countDrafts = products.filter(p => p.status === 'draft').length;

  // Filter & Sort
  const filteredProducts = useMemo(() => {
    let list = [...products];

    // Status Tab filter
    if (filterTab === 'active') {
      list = list.filter(p => p.status === 'active' || (!p.status && p.status !== 'disabled' && p.status !== 'draft'));
    } else if (filterTab === 'disabled') {
      list = list.filter(p => p.status === 'disabled' || p.status === 'draft');
    } else if (filterTab === 'low_stock') {
      list = list.filter(p => p.stockTotal > 0 && p.stockTotal < 20);
    } else if (filterTab === 'out_of_stock') {
      list = list.filter(p => p.stockTotal === 0);
    } else if (filterTab === 'drafts') {
      list = list.filter(p => p.status === 'draft');
    }

    // Category filter
    if (categoryFilter !== 'all') {
      list = list.filter(p => p.category === categoryFilter);
    }

    // Subcategory / Section filter
    if (subcategoryFilter !== 'all') {
      list = list.filter(p => (p.subcategory || getProductSubcategory(p)) === subcategoryFilter);
    }

    // Search query
    if (searchLocal.trim()) {
      const q = searchLocal.toLowerCase().trim();
      list = list.filter(p => 
        p.title.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q) ||
        p.fabric.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q)
      );
    }

    // Sort
    if (sortBy === 'stock-asc') {
      list.sort((a, b) => a.stockTotal - b.stockTotal);
    } else if (sortBy === 'stock-desc') {
      list.sort((a, b) => b.stockTotal - a.stockTotal);
    } else if (sortBy === 'sold-desc') {
      list.sort((a, b) => b.unitsSold - a.unitsSold);
    } else if (sortBy === 'price-desc') {
      list.sort((a, b) => b.price - a.price);
    }

    return list;
  }, [products, filterTab, categoryFilter, subcategoryFilter, searchLocal, sortBy]);

  // Pagination
  const totalPages = Math.ceil(filteredProducts.length / itemsPerPage) || 1;
  const paginatedProducts = useMemo(() => {
    const start = (currentPage - 1) * itemsPerPage;
    return filteredProducts.slice(start, start + itemsPerPage);
  }, [filteredProducts, currentPage]);

  // Bulk Selection
  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedProducts.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedProducts.map(p => p.id));
    }
  };

  const toggleSelectOne = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(i => i !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  // Status toggle (Active <-> Disabled)
  const toggleProductStatus = (product: VendorProduct) => {
    const isCurrentlyActive = product.status === 'active' || (!product.status && product.status !== 'disabled' && product.status !== 'draft');
    const nextStatus: ProductStatus = isCurrentlyActive ? 'disabled' : 'active';
    onUpdateProduct({ ...product, status: nextStatus });
  };

  // Bulk status update (e.g. disable multiple unwanted products at once)
  const handleBulkStatusChange = (newStatus: ProductStatus) => {
    if (selectedIds.length === 0) return;
    const targetProducts = products.filter(p => selectedIds.includes(p.id));
    targetProducts.forEach(p => {
      onUpdateProduct({ ...p, status: newStatus });
    });
    setSelectedIds([]);
  };

  // Inline Quick Stock
  const startEditingStock = (product: VendorProduct) => {
    setEditingStockId(product.id);
    setTempStockValue(product.stockTotal);
  };

  const saveInlineStock = (product: VendorProduct) => {
    const val = Math.max(0, Number(tempStockValue) || 0);
    // Distribute stock proportionally or evenly
    const sizeCount = product.sizes.length || 1;
    const perSize = Math.floor(val / sizeCount);
    const remainder = val % sizeCount;
    
    const updatedSizeStock: Record<string, number> = {};
    product.sizes.forEach((s, idx) => {
      updatedSizeStock[s] = perSize + (idx === 0 ? remainder : 0);
    });

    onUpdateProduct({
      ...product,
      stockTotal: val,
      sizeStock: updatedSizeStock
    });
    setEditingStockId(null);
  };

  const handleDuplicateProduct = (product: VendorProduct) => {
    const newProduct: VendorProduct = {
      ...product,
      id: `copy-${Date.now()}`,
      title: `${product.title} (Copy)`,
      sku: `${product.sku}-CP`,
      unitsSold: 0,
      status: 'draft',
      createdAt: new Date().toISOString().split('T')[0]
    };
    onUpdateProduct(newProduct);
  };

  const exportCSV = () => {
    const headers = ['SKU', 'Title', 'Category', 'Fabric', 'GSM', 'Cost Price', 'Selling Price', 'Stock', 'Units Sold', 'Status'];
    const rows = filteredProducts.map(p => [
      p.sku,
      `"${p.title.replace(/"/g, '""')}"`,
      p.genderLabel,
      `"${p.fabric.replace(/"/g, '""')}"`,
      p.gsm,
      p.costPrice,
      p.price,
      p.stockTotal,
      p.unitsSold,
      p.status
    ]);
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `xapic_catalog_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-5">
      
      {/* Quick Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dcdcdc] pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => { setFilterTab('all'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all ${
              filterTab === 'all'
                ? 'bg-[#111111] text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            All Products ({countAll})
          </button>

          <button
            onClick={() => { setFilterTab('active'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterTab === 'active'
                ? 'bg-emerald-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
            title="Garments visible to customers on the storefront"
          >
            <span className={`w-2 h-2 ${filterTab === 'active' ? 'bg-[#000e8a]' : 'bg-[#111111]'}`} />
            <span>Active / Live ({countActive})</span>
          </button>

          <button
            onClick={() => { setFilterTab('disabled'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterTab === 'disabled'
                ? 'bg-amber-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
            title="Garments temporarily disabled/hidden from customer storefront"
          >
            <EyeOff size={13} className={filterTab === 'disabled' ? 'text-white' : 'text-amber-500'} />
            <span>Disabled / Hidden ({countDisabled})</span>
          </button>

          <button
            onClick={() => { setFilterTab('low_stock'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterTab === 'low_stock'
                ? 'bg-amber-700 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            <AlertTriangle size={13} className={filterTab === 'low_stock' ? 'text-white' : 'text-amber-500'} />
            <span>Low Stock ({countLowStock})</span>
          </button>

          <button
            onClick={() => { setFilterTab('out_of_stock'); setCurrentPage(1); }}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              filterTab === 'out_of_stock'
                ? 'bg-rose-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            <XCircle size={13} className={filterTab === 'out_of_stock' ? 'text-white' : 'text-rose-500'} />
            <span>Out of Stock ({countOutOfStock})</span>
          </button>
        </div>

        {/* Action: Export CSV + Import Excel + Folder Upload + Add Product */}
        <div className="flex items-center gap-2 flex-wrap">
          <button
            onClick={onOpenFolderUpload}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111111] bg-[#000e8a]/20 hover:bg-[#000e8a]/35 border border-[#000e8a]/70 rounded-none transition-colors cursor-pointer"
            title="Upload product folders with 5 photos each and auto-generate descriptions & specs"
          >
            <FolderUp size={13} className="text-[#000e8a]" />
            <span>Folder Upload (5 Photos)</span>
          </button>
          <button
            onClick={onOpenExcelImport}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#111111] bg-[#f5f5f5] hover:bg-[#111111] hover:text-white border border-[#dcdcdc] rounded-none transition-colors cursor-pointer"
            title="Import products from Excel sheet"
          >
            <FileSpreadsheet size={13} className="text-[#000e8a]" />
            <span>Import Excel</span>
          </button>
          <button
            onClick={exportCSV}
            className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-[#5e5e5e] bg-white hover:bg-[#f5f5f5] hover:text-[#111111] border border-[#dcdcdc] rounded-none transition-colors cursor-pointer"
            title="Download CSV Catalog Sheet"
          >
            <Download size={13} />
            <span>Export CSV</span>
          </button>
          <button
            onClick={onOpenAddProduct}
            className="flex items-center gap-1.5 px-3.5 py-1.5 bg-[#000e8a] hover:bg-[#111111] text-white text-xs font-bold rounded-none transition-colors cursor-pointer"
          >
            <Plus size={14} />
            <span>Add Style</span>
          </button>
        </div>
      </div>

      {/* Secondary Filter & Bulk Controls */}
      <div className="bg-white p-3.5 rounded-none border border-[#dcdcdc] flex flex-col md:flex-row md:items-center justify-between gap-3 shadow-none">
        
        {/* Search & Category Filter */}
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="relative w-full sm:w-60">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8a8a]" />
            <input
              type="text"
              placeholder="Search style, SKU, fabric..."
              value={searchLocal}
              onChange={(e) => { setSearchLocal(e.target.value); setCurrentPage(1); }}
              className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#f5f5f5] border border-[#dcdcdc] rounded-none focus:outline-none focus:border-slate-800"
            />
          </div>

          <div className="flex items-center gap-1 bg-[#f5f5f5] p-0.5 rounded-none text-xs font-medium">
            <button
              onClick={() => { setCategoryFilter('all'); setSubcategoryFilter('all'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-none transition-colors cursor-pointer ${
                categoryFilter === 'all' ? 'bg-white text-[#111111] font-semibold shadow-none' : 'text-[#5e5e5e] hover:text-[#111111]'
              }`}
            >
              All ({countAll})
            </button>
            <button
              onClick={() => { setCategoryFilter('boys'); setSubcategoryFilter('all'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-none transition-colors cursor-pointer ${
                categoryFilter === 'boys' ? 'bg-white text-blue-900 font-semibold shadow-none' : 'text-[#5e5e5e] hover:text-[#111111]'
              }`}
            >
              Boys ({countBoys})
            </button>
            <button
              onClick={() => { setCategoryFilter('girls'); setSubcategoryFilter('all'); setCurrentPage(1); }}
              className={`px-2.5 py-1 rounded-none transition-colors cursor-pointer ${
                categoryFilter === 'girls' ? 'bg-white text-rose-900 font-semibold shadow-none' : 'text-[#5e5e5e] hover:text-[#111111]'
              }`}
            >
              Girls ({countGirls})
            </button>
          </div>

          {/* Subcategory / Section Filter */}
          <div className="flex items-center gap-1.5 text-xs text-[#5e5e5e]">
            <span className="text-[11px] font-semibold text-[#5e5e5e] whitespace-nowrap">Section:</span>
            <select
              value={subcategoryFilter}
              onChange={(e) => { setSubcategoryFilter(e.target.value); setCurrentPage(1); }}
              className="bg-[#f5f5f5] border border-[#dcdcdc] rounded-none px-2.5 py-1 text-[#111111] font-medium text-xs focus:outline-none focus:border-slate-800 cursor-pointer"
            >
              {SUBCATEGORIES_BY_GENDER[categoryFilter].map((sub) => (
                <option key={sub.id} value={sub.id}>
                  {sub.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Sort Selector & Results Count & Bulk Quick Actions */}
        <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 text-xs">
          {selectedIds.length > 0 && (
            <div className="flex items-center gap-2 bg-[#f5f5f5] border border-[#dcdcdc]/80 rounded-none px-3 py-1.5 shadow-none">
              <span className="text-[#111111] font-semibold whitespace-nowrap">
                {selectedIds.length} styles selected:
              </span>
              <button
                onClick={() => handleBulkStatusChange('disabled')}
                className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-white rounded-none font-bold text-[11px] flex items-center gap-1 shadow-none transition-colors cursor-pointer"
                title="Temporarily hide selected products from customer storefront"
              >
                <EyeOff size={12} />
                <span>Disable ({selectedIds.length})</span>
              </button>
              <button
                onClick={() => handleBulkStatusChange('active')}
                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-none font-bold text-[11px] flex items-center gap-1 shadow-none transition-colors cursor-pointer"
                title="Enable and show selected products in customer storefront"
              >
                <Eye size={12} />
                <span>Enable ({selectedIds.length})</span>
              </button>
            </div>
          )}

          <div className="flex items-center gap-1.5 text-[#5e5e5e]">
            <span className="whitespace-nowrap">Sort:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#f5f5f5] border border-[#dcdcdc] rounded-none px-2.5 py-1 text-[#111111] font-medium focus:outline-none cursor-pointer"
            >
              <option value="sold-desc">Units Sold (High to Low)</option>
              <option value="stock-asc">Stock Level (Lowest First)</option>
              <option value="stock-desc">Stock Level (Highest First)</option>
              <option value="price-desc">Selling Price (High to Low)</option>
            </select>
          </div>
        </div>

      </div>

      {/* Main SaaS Data Table */}
      <div className="bg-white rounded-none border border-[#dcdcdc] shadow-none overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f5f5f5] border-b border-[#dcdcdc] text-[#5e5e5e] font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4 w-10">
                  <input
                    type="checkbox"
                    checked={selectedIds.length === paginatedProducts.length && paginatedProducts.length > 0}
                    onChange={toggleSelectAll}
                    className="rounded border-[#dcdcdc] text-[#000e8a] focus:ring-black cursor-pointer"
                  />
                </th>
                <th className="py-3.5 px-3">Garment Style</th>
                <th className="py-3.5 px-3">SKU & Batch</th>
                <th className="py-3.5 px-3">Category</th>
                <th className="py-3.5 px-3">Fabric & GSM</th>
                <th className="py-3.5 px-3 text-center">Tiruppur Hub Stock</th>
                <th className="py-3.5 px-3">Cost / Selling (Margin)</th>
                <th className="py-3.5 px-3 text-right">Units Sold</th>
                <th className="py-3.5 px-3 text-center">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dcdcdc]">
              {paginatedProducts.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#8a8a8a]">
                    <p className="font-semibold text-[#5e5e5e] text-sm">No styles match current filter criteria</p>
                    <p className="text-xs text-[#5e5e5e] mt-1">Try resetting search keywords or category filters.</p>
                  </td>
                </tr>
              ) : (
                paginatedProducts.map((item) => {
                  const isSelected = selectedIds.includes(item.id);
                  const marginPercent = Math.round(((item.price - item.costPrice) / item.price) * 100);
                  const isLow = item.stockTotal > 0 && item.stockTotal < 20;
                  const isOut = item.stockTotal === 0;

                  return (
                    <tr
                      key={item.id}
                      className={`hover:bg-[#f5f5f5] transition-colors ${
                        isSelected ? 'bg-[#f5f5f5]' : ''
                      }`}
                    >
                      {/* Checkbox */}
                      <td className="py-3.5 px-4">
                        <input
                          type="checkbox"
                          checked={isSelected}
                          onChange={() => toggleSelectOne(item.id)}
                          className="rounded border-[#dcdcdc] text-[#000e8a] focus:ring-black cursor-pointer"
                        />
                      </td>

                      {/* Image & Style Title */}
                      <td className="py-3.5 px-3 min-w-[220px]">
                        <div 
                          className="flex items-center gap-3 cursor-pointer group"
                          onClick={() => onOpenProductDetail?.(item)}
                          title="Click to view sales timeline, returns & profit"
                        >
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-10 h-13 object-cover object-top rounded-none border border-[#dcdcdc] shrink-0 group-hover:scale-105 transition-transform"
                          />
                          <div className="min-w-0">
                            <p className="font-semibold text-[#111111] group-hover:text-[#000e8a] transition-colors truncate" title={item.title}>
                              {item.title}
                            </p>
                            <span className="text-[10px] bg-[#f5f5f5] text-[#5e5e5e] px-1.5 py-0.2 rounded font-medium">
                              {item.tag}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* SKU & Batch */}
                      <td className="py-3.5 px-3 font-mono text-[#5e5e5e]">
                        <span className="font-bold text-[#111111]">{item.sku}</span>
                        <p className="text-[10px] text-[#8a8a8a]">{item.batchNumber}</p>
                      </td>

                      {/* Category & Section */}
                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`inline-flex items-center text-[11px] font-semibold px-2 py-0.5 rounded-full ${
                            item.category === 'boys'
                              ? 'bg-blue-50 text-blue-700'
                              : 'bg-pink-50 text-pink-700'
                          }`}>
                            {item.genderLabel}
                          </span>
                          <span className="text-[10px] font-medium text-[#5e5e5e] bg-[#f5f5f5] px-1.5 py-0.5 rounded capitalize">
                            {item.subcategory || getProductSubcategory(item)}
                          </span>
                        </div>
                      </td>

                      {/* Fabric & GSM */}
                      <td className="py-3.5 px-3 max-w-[180px]">
                        <p className="text-[#111111] truncate font-medium">{item.fabric}</p>
                        <span className="text-[10px] text-[#000e8a] bg-[#f5f5f5] font-mono px-1.5 py-0.5 rounded font-semibold">
                          {item.gsm} GSM
                        </span>
                      </td>

                      {/* Stock Level with Inline Quick-Edit & Size Matrix */}
                      <td className="py-3.5 px-3 text-center">
                        <div className="flex flex-col items-center gap-1">
                          
                          {/* Stock Counter / Inline editor */}
                          {editingStockId === item.id ? (
                            <div className="flex items-center gap-1">
                              <input
                                type="number"
                                value={tempStockValue}
                                onChange={(e) => setTempStockValue(Number(e.target.value))}
                                className="w-16 px-1.5 py-0.5 text-xs border border-[#111111] rounded font-mono font-bold text-center"
                                autoFocus
                              />
                              <button
                                onClick={() => saveInlineStock(item)}
                                className="p-1 bg-emerald-600 text-white rounded hover:bg-emerald-700"
                                title="Save Stock"
                              >
                                <Check size={12} />
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => startEditingStock(item)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-mono font-bold transition-all ${
                                isOut
                                  ? 'bg-rose-100 text-rose-800 hover:ring-2 hover:ring-rose-400'
                                  : isLow
                                  ? 'bg-amber-100 text-amber-800 hover:ring-2 hover:ring-amber-400'
                                  : 'bg-[#f5f5f5] text-emerald-800 hover:ring-2 hover:ring-emerald-400'
                              }`}
                              title="Click to inline-edit stock"
                            >
                              <span>{item.stockTotal} pcs</span>
                              <span className="text-[9px] font-normal underline">edit</span>
                            </button>
                          )}

                          {/* Size Matrix Trigger */}
                          <button
                            onClick={() => onOpenSizeMatrix(item)}
                            className="text-[10px] text-[#000e8a] hover:text-[#111111] flex items-center gap-0.5 font-medium hover:underline"
                          >
                            <Layers size={10} />
                            <span>Size Matrix</span>
                          </button>
                        </div>
                      </td>

                      {/* Cost / Selling / Margin */}
                      <td className="py-3.5 px-3 font-mono">
                        <div className="flex items-baseline gap-1.5">
                          <span className="font-bold text-[#111111]">₹{item.price}</span>
                          <span className="text-[10px] text-[#8a8a8a]">/ ₹{item.costPrice}</span>
                        </div>
                        <span className="text-[10px] text-[#111111] font-bold">
                          {marginPercent}% Margin
                        </span>
                      </td>

                      {/* Units Sold */}
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-[#111111]">
                        {item.unitsSold}
                      </td>

                      {/* Status Toggle (Active / Disabled) */}
                      <td className="py-3.5 px-3 text-center">
                        {(() => {
                          const isActive = item.status === 'active' || (!item.status && item.status !== 'disabled' && item.status !== 'draft');
                          const isDisabled = item.status === 'disabled' || item.status === 'draft';
                          return (
                            <button
                              onClick={() => toggleProductStatus(item)}
                              className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold transition-all shadow-none cursor-pointer border ${
                                isActive
                                  ? 'bg-[#f5f5f5] text-[#111111] border-emerald-300 hover:bg-rose-50 hover:text-rose-700 hover:border-rose-300'
                                  : 'bg-amber-50 text-amber-800 border-amber-300 hover:bg-[#f5f5f5] hover:text-[#111111] hover:border-emerald-300'
                              }`}
                              title={
                                isActive
                                  ? '🟢 Currently ACTIVE & LIVE on Customer Store. Click to Temporarily Disable (Hide from Store)!'
                                  : '⏸️ Currently DISABLED & HIDDEN from Customer Store. Click to Enable (Make Live)!'
                              }
                            >
                              <span
                                className={`w-2 h-2 rounded-full ${
                                  isActive ? 'bg-[#111111] ' : 'bg-[#000e8a]'
                                }`}
                              />
                              <span>{isActive ? 'Active (Live)' : 'Disabled (Hidden)'}</span>
                            </button>
                          );
                        })()}
                      </td>

                      {/* Action Menu */}
                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => toggleProductStatus(item)}
                            className={`p-1.5 rounded-none transition-colors cursor-pointer ${
                              item.status === 'disabled' || item.status === 'draft'
                                ? 'text-amber-700 bg-amber-100 hover:bg-[#f5f5f5] hover:text-[#111111]'
                                : 'text-[#5e5e5e] hover:text-amber-700 hover:bg-amber-50'
                            }`}
                            title={
                              item.status === 'disabled' || item.status === 'draft'
                                ? 'Click to Enable (Make Live on Store)'
                                : 'Click to Temporarily Disable (Hide from Store)'
                            }
                          >
                            {item.status === 'disabled' || item.status === 'draft' ? (
                              <EyeOff size={14} className="text-amber-600" />
                            ) : (
                              <Eye size={14} className="text-[#111111]" />
                            )}
                          </button>
                          <button
                            onClick={() => onOpenProductDetail?.(item)}
                            className="p-1.5 text-[#111111] hover:text-[#111111] bg-[#f5f5f5] hover:bg-[#f5f5f5] rounded-none transition-colors cursor-pointer"
                            title="Inspect Sales Dates, Returns & Net Profit"
                          >
                            <TrendingUp size={14} />
                          </button>
                          <button
                            onClick={() => onOpenEditProduct(item)}
                            className="p-1.5 text-[#5e5e5e] hover:text-[#000e8a] rounded-none hover:bg-[#f5f5f5] transition-colors cursor-pointer"
                            title="Edit Style Details"
                          >
                            <Edit3 size={14} />
                          </button>
                          <button
                            onClick={() => handleDuplicateProduct(item)}
                            className="p-1.5 text-[#5e5e5e] hover:text-[#111111] rounded-none hover:bg-[#f5f5f5] transition-colors"
                            title="Duplicate Style"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            onClick={() => {
                              if (confirm(`Remove style "${item.title}" from partner hub?`)) {
                                onDeleteProduct(item.id);
                              }
                            }}
                            className="p-1.5 text-[#8a8a8a] hover:text-rose-600 rounded-none hover:bg-rose-50 transition-colors"
                            title="Delete"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Bar */}
        <div className="p-3.5 bg-[#f5f5f5] border-t border-[#dcdcdc] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#5e5e5e]">
          <div>
            Showing <strong className="text-[#111111]">{Math.min(filteredProducts.length, (currentPage - 1) * itemsPerPage + 1)}</strong> to{' '}
            <strong className="text-[#111111]">{Math.min(filteredProducts.length, currentPage * itemsPerPage)}</strong> of{' '}
            <strong className="text-[#111111]">{filteredProducts.length}</strong> styles
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1.5 rounded-none border border-[#dcdcdc] bg-white hover:bg-[#f5f5f5] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronLeft size={14} />
            </button>
            <span className="font-mono font-semibold px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1.5 rounded-none border border-[#dcdcdc] bg-white hover:bg-[#f5f5f5] disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <ChevronRight size={14} />
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
