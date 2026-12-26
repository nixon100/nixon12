import React, { useState } from 'react';
import { 
  TrendingUp, 
  TrendingDown, 
  Package, 
  ShoppingBag, 
  IndianRupee, 
  RotateCcw, 
  AlertCircle, 
  ArrowUpRight, 
  Truck, 
  FileText,
  ChevronRight,
  Sparkles,
  Layers
} from 'lucide-react';
import { VendorProduct, VendorOrder, PartnerNavTab } from '../../types';
import { dailyRevenueTrend, sizeDemandStats, topSellingGarments } from '../../data/vendorData';

interface OverviewTabProps {
  products: VendorProduct[];
  orders: VendorOrder[];
  onNavigateTab: (tab: PartnerNavTab) => void;
  onOpenShippingLabel: (order: VendorOrder) => void;
  onOpenSizeMatrix: (product: VendorProduct) => void;
}

export const OverviewTab: React.FC<OverviewTabProps> = ({
  products,
  orders,
  onNavigateTab,
  onOpenShippingLabel,
  onOpenSizeMatrix
}) => {
  const [chartMetric, setChartMetric] = useState<'revenue' | 'orders'>('revenue');
  const [hoveredPoint, setHoveredPoint] = useState<number | null>(null);

  // Calculations
  const pendingOrders = orders.filter(o => o.status === 'pending');
  const inTransitOrders = orders.filter(o => o.status === 'in_transit');
  const totalStockPieces = products.reduce((acc, p) => acc + p.stockTotal, 0);
  const lowStockProducts = products.filter(p => p.stockTotal > 0 && p.stockTotal < 20);

  // Sparkline SVG helper
  const renderSparkline = (data: number[], color: string, strokeWidth = 2) => {
    const min = Math.min(...data);
    const max = Math.max(...data);
    const range = max - min || 1;
    const width = 100;
    const height = 32;

    const points = data.map((val, idx) => {
      const x = (idx / (data.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 6) - 3;
      return `${x},${y}`;
    }).join(' ');

    return (
      <svg className="w-24 h-8 overflow-visible" viewBox={`0 0 ${width} ${height}`}>
        <polyline
          fill="none"
          stroke={color}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />
      </svg>
    );
  };

  // Chart coordinate calculation
  const maxRevenue = Math.max(...dailyRevenueTrend.map(d => d.revenue));
  const maxOrders = Math.max(...dailyRevenueTrend.map(d => d.orders));

  return (
    <div className="space-y-6">
      
      {/* Tiruppur Hub Urgent Dispatch Alert Banner */}
      {pendingOrders.length > 0 && (
        <div className="bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-transparent border border-amber-200 rounded-none p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 shadow-none">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-amber-100 text-amber-800 flex items-center justify-center shrink-0">
              <Truck size={20} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <span className="font-bold text-xs uppercase tracking-wider text-amber-900">
                  Daily Dispatch Window Active
                </span>
                <span className="w-2 h-2 rounded-full bg-amber-500 " />
              </div>
              <p className="text-xs text-amber-800 mt-0.5">
                <strong>{pendingOrders.length} orders</strong> ready for BlueDart Express Air cutoff (Tiruppur Hub pickup at 3:00 PM).
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigateTab('orders')}
            className="px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white text-xs font-semibold rounded-none transition-all shadow-none self-start sm:self-auto flex items-center gap-1.5"
          >
            <span>View Dispatch Queue</span>
            <ChevronRight size={14} />
          </button>
        </div>
      )}

      {/* Tier 1 - KPI Metric Cards Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* KPI 1: Gross Sales */}
        <div className="bg-white p-5 rounded-none border border-[#dcdcdc] shadow-none hover:border-[#dcdcdc] transition-all">
          <div className="flex items-center justify-between text-[#5e5e5e] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Gross Revenue</span>
            <div className="w-7 h-7 rounded-none bg-[#f5f5f5] text-[#000e8a] flex items-center justify-center">
              <IndianRupee size={15} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-2xl font-bold font-mono text-[#111111] tracking-tight">₹18,42,500</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="inline-flex items-center text-xs font-bold text-[#111111]">
                  <TrendingUp size={13} className="mr-0.5" /> +14.2%
                </span>
                <span className="text-[11px] text-[#8a8a8a]">vs last month</span>
              </div>
            </div>
            <div>
              {renderSparkline([28, 32, 30, 42, 48, 51, 62, 58, 71, 84], '#4F46E5')}
            </div>
          </div>
        </div>

        {/* KPI 2: Net Volume / Units Sold */}
        <div className="bg-white p-5 rounded-none border border-[#dcdcdc] shadow-none hover:border-[#dcdcdc] transition-all">
          <div className="flex items-center justify-between text-[#5e5e5e] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Units Dispatched</span>
            <div className="w-7 h-7 rounded-none bg-[#f5f5f5] text-[#111111] flex items-center justify-center">
              <ShoppingBag size={15} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-2xl font-bold font-mono text-[#111111] tracking-tight">2,840 <span className="text-xs font-normal text-[#5e5e5e]">pcs</span></p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="inline-flex items-center text-xs font-bold text-[#111111]">
                  <TrendingUp size={13} className="mr-0.5" /> +8.6%
                </span>
                <span className="text-[11px] text-[#8a8a8a]">vs last month</span>
              </div>
            </div>
            <div>
              {renderSparkline([20, 24, 22, 28, 34, 38, 44, 42, 48, 55], '#059669')}
            </div>
          </div>
        </div>

        {/* KPI 3: Average Order Value */}
        <div className="bg-white p-5 rounded-none border border-[#dcdcdc] shadow-none hover:border-[#dcdcdc] transition-all">
          <div className="flex items-center justify-between text-[#5e5e5e] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Average Basket (AOV)</span>
            <div className="w-7 h-7 rounded-none bg-blue-50 text-blue-600 flex items-center justify-center">
              <ArrowUpRight size={15} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-2xl font-bold font-mono text-[#111111] tracking-tight">₹1,480</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="inline-flex items-center text-xs font-bold text-[#111111]">
                  <TrendingUp size={13} className="mr-0.5" /> +3.1%
                </span>
                <span className="text-[11px] text-[#8a8a8a]">healthy basket</span>
              </div>
            </div>
            <div>
              {renderSparkline([1320, 1380, 1350, 1410, 1430, 1420, 1460, 1480], '#2563EB')}
            </div>
          </div>
        </div>

        {/* KPI 4: Return Rate */}
        <div className="bg-white p-5 rounded-none border border-[#dcdcdc] shadow-none hover:border-[#dcdcdc] transition-all">
          <div className="flex items-center justify-between text-[#5e5e5e] mb-2">
            <span className="text-xs font-semibold uppercase tracking-wider">Return Rate</span>
            <div className="w-7 h-7 rounded-none bg-rose-50 text-rose-600 flex items-center justify-center">
              <RotateCcw size={15} />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <div>
              <p className="text-2xl font-bold font-mono text-[#111111] tracking-tight">2.4%</p>
              <div className="flex items-center gap-1.5 mt-1">
                <span className="inline-flex items-center text-xs font-bold text-[#111111]">
                  <TrendingDown size={13} className="mr-0.5" /> -0.8%
                </span>
                <span className="text-[11px] text-[#8a8a8a]">low sizing defects</span>
              </div>
            </div>
            <div>
              {renderSparkline([3.8, 3.5, 3.2, 3.0, 2.8, 2.7, 2.5, 2.4], '#059669')}
            </div>
          </div>
        </div>

      </div>

      {/* Tier 2 - Interactive Visual Charts (70% Trend + 30% Category/Size Split) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* 70% Width: Interactive Area Chart */}
        <div className="lg:col-span-8 bg-white p-6 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="font-bold text-[#111111] text-sm">Revenue & Shipment Velocity</h3>
                <span className="text-[10px] bg-[#f5f5f5] text-[#5e5e5e] font-mono px-2 py-0.5 rounded-full font-semibold">
                  30-Day Window
                </span>
              </div>
              <p className="text-xs text-[#5e5e5e] mt-0.5">
                Daily order volume comparing current production period vs previous month
              </p>
            </div>

            {/* Toggle metric */}
            <div className="flex items-center bg-[#f5f5f5] p-1 rounded-none self-start sm:self-auto text-xs font-semibold">
              <button
                onClick={() => setChartMetric('revenue')}
                className={`px-3 py-1.5 rounded-none transition-all ${
                  chartMetric === 'revenue'
                    ? 'bg-white text-[#111111] shadow-none'
                    : 'text-[#5e5e5e] hover:text-[#111111]'
                }`}
              >
                Revenue (₹)
              </button>
              <button
                onClick={() => setChartMetric('orders')}
                className={`px-3 py-1.5 rounded-none transition-all ${
                  chartMetric === 'orders'
                    ? 'bg-white text-[#111111] shadow-none'
                    : 'text-[#5e5e5e] hover:text-[#111111]'
                }`}
              >
                Order Volume (#)
              </button>
            </div>
          </div>

          {/* SVG Area Chart */}
          <div className="relative h-64 w-full">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 700 220" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#4F46E5" stopOpacity="0.25" />
                  <stop offset="100%" stopColor="#4F46E5" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Grid Lines */}
              {[0, 50, 100, 150, 200].map((y) => (
                <line
                  key={y}
                  x1="0"
                  y1={y}
                  x2="700"
                  y2={y}
                  stroke="#E2E8F0"
                  strokeDasharray="4 4"
                  strokeWidth="1"
                />
              ))}

              {/* Previous Period Line (Dotted Gray) */}
              <polyline
                fill="none"
                stroke="#94A3B8"
                strokeWidth="2"
                strokeDasharray="5 5"
                points={dailyRevenueTrend.map((d, i) => {
                  const x = (i / (dailyRevenueTrend.length - 1)) * 700;
                  const val = chartMetric === 'revenue' ? d.lastPeriod : d.orders * 0.85;
                  const max = chartMetric === 'revenue' ? maxRevenue : maxOrders;
                  const y = 200 - (val / max) * 180;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Filled Area */}
              <polygon
                fill="url(#areaGradient)"
                points={`
                  0,200
                  ${dailyRevenueTrend.map((d, i) => {
                    const x = (i / (dailyRevenueTrend.length - 1)) * 700;
                    const val = chartMetric === 'revenue' ? d.revenue : d.orders;
                    const max = chartMetric === 'revenue' ? maxRevenue : maxOrders;
                    const y = 200 - (val / max) * 180;
                    return `${x},${y}`;
                  }).join(' ')}
                  700,200
                `}
              />

              {/* Current Period Primary Solid Line */}
              <polyline
                fill="none"
                stroke="#4F46E5"
                strokeWidth="3"
                strokeLinecap="round"
                strokeLinejoin="round"
                points={dailyRevenueTrend.map((d, i) => {
                  const x = (i / (dailyRevenueTrend.length - 1)) * 700;
                  const val = chartMetric === 'revenue' ? d.revenue : d.orders;
                  const max = chartMetric === 'revenue' ? maxRevenue : maxOrders;
                  const y = 200 - (val / max) * 180;
                  return `${x},${y}`;
                }).join(' ')}
              />

              {/* Data points */}
              {dailyRevenueTrend.map((d, i) => {
                const x = (i / (dailyRevenueTrend.length - 1)) * 700;
                const val = chartMetric === 'revenue' ? d.revenue : d.orders;
                const max = chartMetric === 'revenue' ? maxRevenue : maxOrders;
                const y = 200 - (val / max) * 180;
                const isHovered = hoveredPoint === i;

                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y}
                      r={isHovered ? 6 : 4}
                      fill="#FFFFFF"
                      stroke="#4F46E5"
                      strokeWidth={isHovered ? 3 : 2}
                      className="cursor-pointer transition-all"
                      onMouseEnter={() => setHoveredPoint(i)}
                      onMouseLeave={() => setHoveredPoint(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Hover Tooltip display */}
            {hoveredPoint !== null && (
              <div
                className="absolute top-2 left-1/2 -translate-x-1/2 bg-[#111111] text-white text-xs px-3 py-1.5 rounded-none shadow-none pointer-events-none flex items-center gap-3 z-10"
              >
                <span className="font-semibold text-slate-300">{dailyRevenueTrend[hoveredPoint].date}</span>
                <span className="font-mono text-[#000e8a] font-bold">
                  {chartMetric === 'revenue'
                    ? `₹${dailyRevenueTrend[hoveredPoint].revenue.toLocaleString('en-IN')}`
                    : `${dailyRevenueTrend[hoveredPoint].orders} orders`}
                </span>
                <span className="text-[10px] text-[#8a8a8a]">
                  Last period: {chartMetric === 'revenue' ? `₹${dailyRevenueTrend[hoveredPoint].lastPeriod.toLocaleString('en-IN')}` : '~'}
                </span>
              </div>
            )}
          </div>

          {/* Chart X-Axis Labels */}
          <div className="flex justify-between text-[11px] text-[#8a8a8a] pt-3 border-t border-[#dcdcdc] font-mono">
            <span>Aug 25</span>
            <span>Sep 01</span>
            <span>Sep 08</span>
            <span>Sep 15</span>
            <span>Sep 22 (Today)</span>
          </div>

          {/* Chart Legend */}
          <div className="flex items-center justify-end gap-5 pt-3 text-xs text-[#5e5e5e]">
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#111111]" />
              <span>Current Cycle (Autumn 2026)</span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-3 h-0.5 border-t-2 border-dashed border-slate-400" />
              <span>Prior Month Baseline</span>
            </div>
          </div>
        </div>

        {/* 30% Width: Segment Breakdown & Size Demand Matrix */}
        <div className="lg:col-span-4 space-y-6">
          
          {/* Segment Share: Boys vs Girls */}
          <div className="bg-white p-5 rounded-none border border-[#dcdcdc] shadow-none">
            <h3 className="font-bold text-[#111111] text-sm mb-1">Category Revenue Share</h3>
            <p className="text-xs text-[#5e5e5e] mb-4">Distribution across kids collections</p>

            <div className="flex items-center gap-5">
              {/* Simple Donut SVG */}
              <div className="relative w-24 h-24 shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 36 36">
                  {/* Background Circle */}
                  <circle cx="18" cy="18" r="14" fill="none" stroke="#F1F5F9" strokeWidth="4" />
                  {/* Boys Segment 52% */}
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#4F46E5"
                    strokeWidth="4"
                    strokeDasharray="45.7 100"
                    strokeDashoffset="0"
                  />
                  {/* Girls Segment 48% */}
                  <circle
                    cx="18"
                    cy="18"
                    r="14"
                    fill="none"
                    stroke="#EC4899"
                    strokeWidth="4"
                    strokeDasharray="42.2 100"
                    strokeDashoffset="-45.7"
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-[10px] font-bold text-[#111111]">TOTAL</span>
                  <span className="text-[9px] text-[#8a8a8a] font-mono">30 SKUs</span>
                </div>
              </div>

              {/* Legend List */}
              <div className="flex-1 space-y-2 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-[#111111]" />
                    <span className="text-[#5e5e5e] font-medium">Boys Wear</span>
                  </div>
                  <span className="font-mono font-bold text-[#111111]">52% (₹9.58L)</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full bg-pink-500" />
                    <span className="text-[#5e5e5e] font-medium">Girls Wear</span>
                  </div>
                  <span className="font-mono font-bold text-[#111111]">48% (₹8.84L)</span>
                </div>
              </div>
            </div>
          </div>

          {/* Size Demand Histogram */}
          <div className="bg-white p-5 rounded-none border border-[#dcdcdc] shadow-none">
            <div className="flex items-center justify-between mb-3">
              <div>
                <h3 className="font-bold text-[#111111] text-sm">Size Demand Curve</h3>
                <p className="text-[11px] text-[#5e5e5e]">Fastest moving sizes in Tiruppur batches</p>
              </div>
              <span className="text-[10px] text-[#111111] bg-[#f5f5f5] px-2 py-0.5 rounded font-bold">
                4-5Y Peak
              </span>
            </div>

            <div className="space-y-2.5">
              {sizeDemandStats.map((item) => (
                <div key={item.size} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-bold text-[#111111] font-mono">{item.size}</span>
                    <span className="text-[#5e5e5e] font-mono">{item.units} pcs ({item.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 bg-[#f5f5f5] rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${
                        item.size === '4-5Y' ? 'bg-[#111111]' : 'bg-slate-700'
                      }`}
                      style={{ width: `${item.percentage * 2.2}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

      </div>

      {/* Tier 3 - Top Selling Garments Leaderboard & Recent Orders Stream */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Top 5 Best Sellers */}
        <div className="lg:col-span-7 bg-white p-6 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-[#111111] text-sm">Top 5 Best-Selling Garments</h3>
              <p className="text-xs text-[#5e5e5e]">Highest velocity apparel across this sales cycle</p>
            </div>
            <button
              onClick={() => onNavigateTab('products')}
              className="text-xs font-semibold text-[#000e8a] hover:text-[#111111] flex items-center gap-1"
            >
              <span>View All 30 Styles</span>
              <ChevronRight size={13} />
            </button>
          </div>

          <div className="divide-y divide-[#dcdcdc]">
            {topSellingGarments.map((g, index) => {
              const matchedProduct = products.find(p => p.id === g.id);
              return (
                <div key={g.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="font-mono text-xs font-bold text-[#8a8a8a] w-4">
                      #{index + 1}
                    </span>
                    <img
                      src={g.image}
                      alt={g.title}
                      className="w-11 h-14 object-cover object-top rounded-none border border-[#dcdcdc] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#111111] truncate">{g.title}</p>
                      <p className="text-[11px] text-[#5e5e5e] font-mono mt-0.5">{g.sku} &bull; {g.fabric}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[10px] bg-[#f5f5f5] text-[#5e5e5e] px-1.5 py-0.2 rounded font-medium">
                          {g.category}
                        </span>
                        <span className={`text-[10px] font-semibold ${
                          g.stockLeft < 20 ? 'text-amber-600' : 'text-[#111111]'
                        }`}>
                          {g.stockLeft} pcs in hub
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="font-mono text-xs font-bold text-[#111111]">
                      {g.unitsSold} sold
                    </p>
                    <p className="text-[11px] font-mono text-[#111111] font-medium mt-0.5">
                      ₹{g.revenue.toLocaleString('en-IN')}
                    </p>
                    {matchedProduct && (
                      <button
                        onClick={() => onOpenSizeMatrix(matchedProduct)}
                        className="text-[10px] text-[#000e8a] hover:underline mt-1 block"
                      >
                        Size Matrix
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Right: Recent Orders Stream */}
        <div className="lg:col-span-5 bg-white p-6 rounded-none border border-[#dcdcdc] shadow-none">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="font-bold text-[#111111] text-sm">Parent Orders Stream</h3>
              <p className="text-xs text-[#5e5e5e]">Direct bookings awaiting delivery</p>
            </div>
            <button
              onClick={() => onNavigateTab('orders')}
              className="text-xs font-semibold text-[#000e8a] hover:text-[#111111] flex items-center gap-1"
            >
              <span>Manage (12)</span>
              <ChevronRight size={13} />
            </button>
          </div>

          <div className="space-y-3">
            {orders.slice(0, 4).map((order) => (
              <div
                key={order.id}
                className="p-3.5 bg-[#f5f5f5] hover:bg-[#f5f5f5] rounded-none border border-[#dcdcdc] transition-all flex items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-mono text-xs font-bold text-[#111111]">{order.id}</span>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full ${
                      order.status === 'pending'
                        ? 'bg-amber-100 text-amber-800'
                        : order.status === 'in_transit'
                        ? 'bg-blue-100 text-blue-800'
                        : 'bg-[#f5f5f5] text-emerald-800'
                    }`}>
                      {order.status === 'pending' ? 'Pending Packing' : order.status === 'in_transit' ? 'In-Transit' : 'Delivered'}
                    </span>
                  </div>
                  <p className="text-xs text-[#5e5e5e] font-medium truncate">{order.customerName}</p>
                  <p className="text-[11px] text-[#5e5e5e] truncate">
                    {order.city}, {order.state} &bull; {order.items.length} garments
                  </p>
                </div>

                <div className="text-right shrink-0">
                  <p className="font-mono text-xs font-bold text-[#111111]">₹{order.totalAmount}</p>
                  <button
                    onClick={() => onOpenShippingLabel(order)}
                    className="mt-1.5 px-2.5 py-1 bg-white hover:bg-[#f5f5f5] border border-[#dcdcdc] text-[#111111] text-[10px] font-semibold rounded-none shadow-none transition-colors flex items-center gap-1"
                  >
                    <FileText size={11} className="text-[#5e5e5e]" />
                    <span>Label</span>
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-[#dcdcdc] text-center">
            <button
              onClick={() => onNavigateTab('orders')}
              className="w-full py-2 bg-[#f5f5f5] hover:bg-slate-200 text-[#111111] text-xs font-semibold rounded-none transition-colors"
            >
              Open Full Shipping Management &rarr;
            </button>
          </div>
        </div>

      </div>

    </div>
  );
};
