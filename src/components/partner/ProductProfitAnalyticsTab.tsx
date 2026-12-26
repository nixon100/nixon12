import React, { useState, useMemo } from 'react';
import { 
  IndianRupee, 
  TrendingUp, 
  RotateCcw, 
  Package, 
  Search, 
  Filter, 
  ArrowUpDown, 
  Eye, 
  Calendar, 
  Layers, 
  CheckCircle2, 
  AlertCircle,
  Download,
  Building2,
  Sparkles,
  ArrowRight
} from 'lucide-react';
import { VendorProduct, VendorOrder, Gender } from '../../types';
import { MAIN_CATEGORY_TABS, SUBCATEGORIES_BY_GENDER, getProductSubcategory } from '../../data/categories';
import { calculateProductFinancials, ProductFinancialSummary } from '../../utils/productFinancials';

interface ProductProfitAnalyticsTabProps {
  products: VendorProduct[];
  orders: VendorOrder[];
  onOpenProductDetail: (product: VendorProduct) => void;
}

export const ProductProfitAnalyticsTab: React.FC<ProductProfitAnalyticsTabProps> = ({
  products,
  orders,
  onOpenProductDetail
}) => {
  const [selectedCategory, setSelectedCategory] = useState<'all' | 'boys' | 'girls'>('all');
  const [selectedSubcategory, setSelectedSubcategory] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'profit-desc' | 'sold-desc' | 'returns-desc' | 'stock-desc' | 'margin-desc'>('profit-desc');

  // Calculate financials for all products
  const productFinancialsList: ProductFinancialSummary[] = useMemo(() => {
    return products.map((p) => calculateProductFinancials(p, orders));
  }, [products, orders]);

  // Filter & Sort
  const filteredFinancials = useMemo(() => {
    let list = productFinancialsList;

    // Category filter
    if (selectedCategory !== 'all') {
      list = list.filter((p) => p.category === selectedCategory);
    }

    // Subcategory filter
    if (selectedSubcategory !== 'all') {
      list = list.filter((p) => p.subcategory === selectedSubcategory);
    }

    // Search query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.sku.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q)
      );
    }

    // Sort
    return [...list].sort((a, b) => {
      if (sortBy === 'profit-desc') return b.netProfit - a.netProfit;
      if (sortBy === 'sold-desc') return b.unitsSold - a.unitsSold;
      if (sortBy === 'returns-desc') return b.unitsReturned - a.unitsReturned;
      if (sortBy === 'stock-desc') return b.currentStock - a.currentStock;
      if (sortBy === 'margin-desc') return b.unitMarginPercent - a.unitMarginPercent;
      return 0;
    });
  }, [productFinancialsList, selectedCategory, selectedSubcategory, searchQuery, sortBy]);

  // Aggregated totals for the selected category & section
  const totals = useMemo(() => {
    const totalRevenue = filteredFinancials.reduce((acc, p) => acc + p.grossRevenue, 0);
    const totalProfit = filteredFinancials.reduce((acc, p) => acc + p.netProfit, 0);
    const totalSold = filteredFinancials.reduce((acc, p) => acc + p.unitsSold, 0);
    const totalReturns = filteredFinancials.reduce((acc, p) => acc + p.unitsReturned, 0);
    const totalStock = filteredFinancials.reduce((acc, p) => acc + p.currentStock, 0);
    const totalInventoryValue = filteredFinancials.reduce((acc, p) => acc + p.inventoryCostValue, 0);
    const overallMargin = totalRevenue > 0 ? Math.round((totalProfit / totalRevenue) * 100) : 0;
    const overallReturnRate = totalSold > 0 ? Number(((totalReturns / totalSold) * 100).toFixed(1)) : 0;

    return {
      totalRevenue,
      totalProfit,
      totalSold,
      totalReturns,
      totalStock,
      totalInventoryValue,
      overallMargin,
      overallReturnRate,
      productCount: filteredFinancials.length
    };
  }, [filteredFinancials]);

  // Export CSV of this category's financials
  const exportCategoryCSV = () => {
    const headers = [
      'Product Title',
      'SKU',
      'Category',
      'Section',
      'Selling Price',
      'Cost Price',
      'Margin Per Pc',
      'Margin %',
      'Units Sold',
      'Gross Revenue',
      'Units Returned',
      'Return Rate %',
      'Total Refunds',
      'Net Profit',
      'Stock Pieces',
      'Inventory Cost Value'
    ];

    const rows = filteredFinancials.map((p) => [
      `"${p.title.replace(/"/g, '""')}"`,
      p.sku,
      p.category,
      p.subcategory,
      p.sellingPrice,
      p.costPrice,
      p.unitMargin,
      `${p.unitMarginPercent}%`,
      p.unitsSold,
      p.grossRevenue,
      p.unitsReturned,
      `${p.returnRatePercent}%`,
      p.totalRefunds,
      p.netProfit,
      p.currentStock,
      p.inventoryCostValue
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `xapic_${selectedCategory}_${selectedSubcategory}_profit_ledger.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      
      {/* ================= TOP HEADER BANNER ================= */}
      <div className="bg-white p-5 sm:p-6 rounded-none border border-[#dcdcdc] shadow-none flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="p-2 rounded-none bg-[#f5f5f5] border border-[#dcdcdc] text-[#000e8a]">
              <IndianRupee className="w-5 h-5" />
            </span>
            <div>
              <h2 className="text-lg font-bold text-[#111111]">
                Product Sales, Returns & Profit Ledger
              </h2>
              <p className="text-xs text-[#5e5e5e]">
                Explore individual garment sales dates, customer return logs, realized mill profit, and inventory valuation across every category.
              </p>
            </div>
          </div>
        </div>

        <button
          onClick={exportCategoryCSV}
          className="flex items-center gap-2 px-3.5 py-2 bg-[#111111] hover:bg-[#000e8a] text-white rounded-none text-xs font-semibold shadow-none transition-colors cursor-pointer self-start md:self-center"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export Financial Ledger CSV</span>
        </button>
      </div>

      {/* ================= CATEGORY & SUBCATEGORY SELECTOR ================= */}
      <div className="bg-white p-4 rounded-none border border-[#dcdcdc] shadow-none space-y-4">
        
        {/* Main Category Tabs (All / Boys / Girls) */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#dcdcdc] pb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-[#5e5e5e] uppercase tracking-wider mr-1">
              Select Category:
            </span>
            <div className="flex items-center gap-1.5 bg-[#f5f5f5] p-1 rounded-none">
              <button
                onClick={() => { setSelectedCategory('all'); setSelectedSubcategory('all'); }}
                className={`px-3 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'all'
                    ? 'bg-[#111111] text-white shadow-none'
                    : 'text-[#5e5e5e] hover:text-[#111111]'
                }`}
              >
                All Categories (Common)
              </button>
              <button
                onClick={() => { setSelectedCategory('boys'); setSelectedSubcategory('all'); }}
                className={`px-3 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'boys'
                    ? 'bg-blue-600 text-white shadow-none'
                    : 'text-[#5e5e5e] hover:text-[#111111]'
                }`}
              >
                Boys Squad ({productFinancialsList.filter((p) => p.category === 'boys').length})
              </button>
              <button
                onClick={() => { setSelectedCategory('girls'); setSelectedSubcategory('all'); }}
                className={`px-3 py-1.5 rounded-none text-xs font-bold transition-all cursor-pointer ${
                  selectedCategory === 'girls'
                    ? 'bg-rose-600 text-white shadow-none'
                    : 'text-[#5e5e5e] hover:text-[#111111]'
                }`}
              >
                Girls Magic ({productFinancialsList.filter((p) => p.category === 'girls').length})
              </button>
            </div>
          </div>

          <div className="text-xs text-[#5e5e5e] font-medium">
            Showing <strong className="text-[#111111]">{filteredFinancials.length}</strong> styles in current view
          </div>
        </div>

        {/* Subcategories (Sections) Chips */}
        <div>
          <div className="flex items-center gap-2 mb-2">
            <Layers className="w-3.5 h-3.5 text-[#8a8a8a]" />
            <span className="text-[11px] font-bold text-[#5e5e5e] uppercase tracking-wider">
              Garment Section / Subcategory:
            </span>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-none">
            {SUBCATEGORIES_BY_GENDER[selectedCategory].map((sub) => {
              const isSelected = selectedSubcategory === sub.id;
              const count = productFinancialsList.filter((p) => {
                const matchCat = selectedCategory === 'all' || p.category === selectedCategory;
                const matchSub = sub.id === 'all' || p.subcategory === sub.id;
                return matchCat && matchSub;
              }).length;

              return (
                <button
                  key={sub.id}
                  onClick={() => setSelectedSubcategory(sub.id)}
                  className={`px-3 py-1.5 rounded-none text-xs font-semibold whitespace-nowrap transition-all cursor-pointer flex items-center gap-1.5 ${
                    isSelected
                      ? 'bg-[#111111] text-white shadow-none font-bold'
                      : 'bg-[#f5f5f5] hover:bg-[#f5f5f5] text-[#5e5e5e] border border-[#dcdcdc]'
                  }`}
                >
                  <span>{sub.label}</span>
                  <span className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono font-bold ${
                    isSelected ? 'bg-white/20 text-white' : 'bg-slate-200 text-[#5e5e5e]'
                  }`}>
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

      </div>

      {/* ================= CATEGORY AGGREGATE SUMMARY BANNER ================= */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        
        {/* Total Net Profit */}
        <div className="bg-white p-4 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex items-center justify-between text-xs text-[#5e5e5e] font-medium">
            <span>Realized Net Profit</span>
            <span className="text-[10px] font-mono bg-[#f5f5f5] text-emerald-800 font-bold px-1.5 py-0.2 rounded">
              {totals.overallMargin}% avg
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-[#111111] mt-1">
            ₹{totals.totalProfit.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#8a8a8a] mt-0.5">
            After COGS, dyeing & reverse return costs
          </div>
        </div>

        {/* Total Gross Revenue */}
        <div className="bg-white p-4 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex items-center justify-between text-xs text-[#5e5e5e] font-medium">
            <span>Total Sales Value (GMV)</span>
            <span className="text-[10px] font-mono bg-blue-100 text-blue-800 font-bold px-1.5 py-0.2 rounded">
              {totals.totalSold} sold
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-[#111111] mt-1">
            ₹{totals.totalRevenue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#8a8a8a] mt-0.5">
            Across {totals.productCount} active styles
          </div>
        </div>

        {/* Customer Returns */}
        <div className="bg-white p-4 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex items-center justify-between text-xs text-[#5e5e5e] font-medium">
            <span>Customer Returns</span>
            <span className="text-[10px] font-mono bg-rose-100 text-rose-800 font-bold px-1.5 py-0.2 rounded">
              {totals.overallReturnRate}% rate
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-rose-600 mt-1">
            {totals.totalReturns} garments
          </div>
          <div className="text-[11px] text-[#8a8a8a] mt-0.5">
            Healthy low sizing defect benchmark
          </div>
        </div>

        {/* Warehouse Inventory Cost Value */}
        <div className="bg-white p-4 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex items-center justify-between text-xs text-[#5e5e5e] font-medium">
            <span>Warehouse Stock Value</span>
            <span className="text-[10px] font-mono bg-cyan-100 text-cyan-800 font-bold px-1.5 py-0.2 rounded">
              {totals.totalStock} in stock
            </span>
          </div>
          <div className="text-xl sm:text-2xl font-black font-mono text-cyan-700 mt-1">
            ₹{totals.totalInventoryValue.toLocaleString('en-IN')}
          </div>
          <div className="text-[11px] text-[#8a8a8a] mt-0.5">
            Asset value ready at Tiruppur mills
          </div>
        </div>

      </div>

      {/* ================= SEARCH & SORT CONTROLS ================= */}
      <div className="bg-white p-3.5 rounded-none border border-[#dcdcdc] shadow-none flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="relative w-full sm:w-72">
          <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8a8a]" />
          <input
            type="text"
            placeholder="Search style, SKU, section..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-[#f5f5f5] border border-[#dcdcdc] rounded-none focus:outline-none focus:border-slate-800"
          />
        </div>

        <div className="flex items-center gap-2 text-xs">
          <span className="text-[#5e5e5e] font-medium whitespace-nowrap">Sort By:</span>
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as any)}
            className="bg-[#f5f5f5] border border-[#dcdcdc] rounded-none px-2.5 py-1 text-[#111111] font-medium focus:outline-none cursor-pointer"
          >
            <option value="profit-desc">Highest Net Profit (₹)</option>
            <option value="sold-desc">Highest Units Sold</option>
            <option value="returns-desc">Highest Returns Count</option>
            <option value="margin-desc">Highest Margin %</option>
            <option value="stock-desc">Remaining Stock (High to Low)</option>
          </select>
        </div>
      </div>

      {/* ================= INDIVIDUAL PRODUCTS FINANCIAL TABLE ================= */}
      <div className="bg-white rounded-none border border-[#dcdcdc] shadow-none overflow-hidden">
        <div className="px-5 py-3.5 bg-[#f5f5f5] border-b border-[#dcdcdc] flex items-center justify-between">
          <div className="text-xs font-bold uppercase tracking-wider text-[#5e5e5e] flex items-center gap-2">
            <span>Garment Financial Breakdown</span>
            <span className="text-[11px] text-[#8a8a8a] normal-case font-normal">
              (Click any product to inspect sales timeline & customer return logs)
            </span>
          </div>
          <span className="text-[11px] font-mono text-[#5e5e5e] font-semibold">
            {filteredFinancials.length} Products
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f5f5f5] border-b border-[#dcdcdc] text-[#5e5e5e] font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3 px-4">Garment Style</th>
                <th className="py-3 px-3">Category & Section</th>
                <th className="py-3 px-3 text-right">Selling Price</th>
                <th className="py-3 px-3 text-right">Mill Cost</th>
                <th className="py-3 px-3 text-center">Margin</th>
                <th className="py-3 px-3 text-center">Units Sold</th>
                <th className="py-3 px-3 text-center">Returns</th>
                <th className="py-3 px-3 text-right">Gross GMV</th>
                <th className="py-3 px-3 text-right">Net Profit</th>
                <th className="py-3 px-4 text-center">Sales & Return Details</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dcdcdc]">
              {filteredFinancials.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-[#8a8a8a]">
                    <p className="font-semibold text-[#5e5e5e] text-sm">No products found in this section</p>
                    <p className="text-xs text-[#5e5e5e] mt-1">Try resetting the subcategory filter.</p>
                  </td>
                </tr>
              ) : (
                filteredFinancials.map((fin) => {
                  const originalProduct = products.find((p) => p.id === fin.productId) || products[0];

                  return (
                    <tr
                      key={fin.productId}
                      className="hover:bg-[#f5f5f5] transition-colors group cursor-pointer"
                      onClick={() => onOpenProductDetail(originalProduct)}
                    >
                      {/* Product Thumbnail & Title */}
                      <td className="py-3.5 px-4 min-w-[220px]">
                        <div className="flex items-center gap-3">
                          <img
                            src={fin.image}
                            alt={fin.title}
                            className="w-10 h-13 object-cover object-top rounded-none border border-[#dcdcdc] shrink-0 shadow-none"
                          />
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <p className="font-bold text-[#111111] group-hover:text-[#000e8a] transition-colors truncate">
                                {fin.title}
                              </p>
                              {originalProduct?.status === 'disabled' && (
                                <span className="text-[9px] bg-amber-100 text-amber-800 font-bold px-1.5 py-0.5 rounded-full shrink-0">
                                  Disabled
                                </span>
                              )}
                            </div>
                            <span className="font-mono text-[10px] text-[#8a8a8a] font-semibold uppercase">
                              {fin.sku}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Category & Section */}
                      <td className="py-3.5 px-3">
                        <div className="flex flex-col gap-1 items-start">
                          <span className={`inline-flex items-center text-[10px] font-semibold px-2 py-0.2 rounded-full ${
                            fin.category === 'boys' ? 'bg-blue-50 text-blue-700' : 'bg-pink-50 text-pink-700'
                          }`}>
                            {fin.category === 'boys' ? 'Boys' : 'Girls'}
                          </span>
                          <span className="text-[10px] font-medium text-[#5e5e5e] bg-[#f5f5f5] px-1.5 py-0.2 rounded capitalize">
                            {fin.subcategory}
                          </span>
                        </div>
                      </td>

                      {/* Selling Price */}
                      <td className="py-3.5 px-3 text-right font-mono font-bold text-[#111111]">
                        ₹{fin.sellingPrice}
                      </td>

                      {/* Cost Price */}
                      <td className="py-3.5 px-3 text-right font-mono text-[#5e5e5e]">
                        ₹{fin.costPrice}
                      </td>

                      {/* Margin */}
                      <td className="py-3.5 px-3 text-center">
                        <span className="font-mono text-xs font-bold text-[#111111] bg-[#f5f5f5] px-2 py-0.5 rounded-full">
                          {fin.unitMarginPercent}%
                        </span>
                        <div className="text-[10px] text-[#8a8a8a] mt-0.5">
                          ₹{fin.unitMargin}/pc
                        </div>
                      </td>

                      {/* Units Sold */}
                      <td className="py-3.5 px-3 text-center font-mono">
                        <span className="font-bold text-[#111111] text-xs">
                          {fin.unitsSold} pcs
                        </span>
                        <div className="text-[10px] text-[#8a8a8a]">
                          {fin.currentStock} in stock
                        </div>
                      </td>

                      {/* Returns */}
                      <td className="py-3.5 px-3 text-center">
                        <span className={`font-mono text-xs font-semibold px-2 py-0.5 rounded-full ${
                          fin.unitsReturned > 0 ? 'bg-rose-50 text-rose-700' : 'bg-[#f5f5f5] text-[#5e5e5e]'
                        }`}>
                          {fin.unitsReturned} returned
                        </span>
                        <div className="text-[10px] text-[#8a8a8a] mt-0.5">
                          {fin.returnRatePercent}% rate
                        </div>
                      </td>

                      {/* Gross GMV */}
                      <td className="py-3.5 px-3 text-right font-mono font-semibold text-[#5e5e5e]">
                        ₹{fin.grossRevenue.toLocaleString('en-IN')}
                      </td>

                      {/* Net Profit */}
                      <td className="py-3.5 px-3 text-right font-mono">
                        <div className="text-sm font-black text-[#111111]">
                          ₹{fin.netProfit.toLocaleString('en-IN')}
                        </div>
                      </td>

                      {/* Action Button */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            onOpenProductDetail(originalProduct);
                          }}
                          className="px-3 py-1.5 bg-[#f5f5f5] hover:bg-[#f5f5f5] text-[#000e8a] hover:text-[#111111] rounded-none text-xs font-bold transition-all flex items-center gap-1.5 mx-auto shadow-none cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5 text-[#000e8a]" />
                          <span>Inspect Dates & Profit</span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

    </div>
  );
};
