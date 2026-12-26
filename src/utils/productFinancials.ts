import { VendorProduct, VendorOrder, Gender } from '../types';
import { getProductSubcategory } from '../data/categories';

export interface ProductSalesEvent {
  id: string;
  orderId: string;
  orderDate: string;
  orderTime: string;
  customerName: string;
  city: string;
  state: string;
  size: string;
  quantity: number;
  unitPrice: number;
  costPrice: number;
  grossAmount: number;
  profitEarned: number;
  paymentMethod: 'upi' | 'card' | 'cod';
  status: 'delivered' | 'in_transit' | 'pending' | 'returned';
  trackingNumber: string;
}

export interface ProductReturnEvent {
  id: string;
  orderId: string;
  returnDate: string;
  customerName: string;
  city: string;
  state: string;
  size: string;
  quantity: number;
  refundAmount: number;
  reason: string;
  condition: string;
  lossImpact: number;
}

export interface ProductFinancialSummary {
  productId: string;
  sku: string;
  title: string;
  category: Gender;
  subcategory: string;
  image: string;
  unitsSold: number;
  unitsReturned: number;
  netUnitsDelivered: number;
  returnRatePercent: number;
  sellingPrice: number;
  costPrice: number;
  unitMargin: number;
  unitMarginPercent: number;
  grossRevenue: number;
  cogs: number; // Cost of Goods Sold
  totalRefunds: number;
  netProfit: number;
  currentStock: number;
  inventoryCostValue: number;
  inventoryRetailValue: number;
  salesEvents: ProductSalesEvent[];
  returnEvents: ProductReturnEvent[];
  monthlyBreakdown: { month: string; units: number; revenue: number; profit: number }[];
}

const SAMPLE_CUSTOMERS = [
  { name: 'Ananya S. Iyer', city: 'Chennai', state: 'Tamil Nadu' },
  { name: 'Raghavan Pillai', city: 'Coimbatore', state: 'Tamil Nadu' },
  { name: 'Deepa Hegde', city: 'Bengaluru', state: 'Karnataka' },
  { name: 'Vikramaditya Shinde', city: 'Pune', state: 'Maharashtra' },
  { name: 'Sneha Patel', city: 'Ahmedabad', state: 'Gujarat' },
  { name: 'Karthik Narayanan', city: 'Madurai', state: 'Tamil Nadu' },
  { name: 'Priya Mehra', city: 'New Delhi', state: 'Delhi NCR' },
  { name: 'Gautam Varma', city: 'Hyderabad', state: 'Telangana' },
  { name: 'Meenakshi Sundaram', city: 'Tiruchirappalli', state: 'Tamil Nadu' },
  { name: 'Sunil Menon', city: 'Kochi', state: 'Kerala' },
  { name: 'Aditi Deshmukh', city: 'Mumbai', state: 'Maharashtra' },
  { name: 'Rajesh Subramanian', city: 'Tiruppur', state: 'Tamil Nadu' },
  { name: 'Swetha Ramakrishnan', city: 'Salem', state: 'Tamil Nadu' },
  { name: 'Arjun Dasgupta', city: 'Kolkata', state: 'West Bengal' },
  { name: 'Pooja Agarwal', city: 'Jaipur', state: 'Rajasthan' },
  { name: 'Naveen Kumar', city: 'Erode', state: 'Tamil Nadu' }
];

const RETURN_REASONS = [
  'Size too tight around chest; requested exchange to next size',
  'Child prefers looser comfort fit for school playwear',
  'Ordered two sizes to try at home (kept larger size, returned smaller)',
  'Waist elastic slightly snug for toddler',
  'Customer selected wrong colorway during checkout',
  'Fabric feel slightly heavier than expected for summer',
  'Gift duplicate from relative'
];

/**
 * Computes deep sales timeline, return logs, profit margins and inventory valuation
 * for any given product in the catalog.
 */
export function calculateProductFinancials(
  product: VendorProduct,
  liveOrders: VendorOrder[] = []
): ProductFinancialSummary {
  const sellingPrice = Number(product.price) || 899;
  const costPrice = Number(product.costPrice) || Math.round(sellingPrice * 0.42);
  const unitMargin = Math.max(0, sellingPrice - costPrice);
  const unitMarginPercent = Math.round((unitMargin / (sellingPrice || 1)) * 100);
  const subcategory = product.subcategory || getProductSubcategory(product);

  const salesEvents: ProductSalesEvent[] = [];
  const returnEvents: ProductReturnEvent[] = [];

  // 1. Gather matching events from live vendor orders
  liveOrders.forEach((order) => {
    order.items.forEach((item) => {
      const match =
        item.productId === product.id ||
        (item.sku && product.sku && item.sku.toLowerCase() === product.sku.toLowerCase()) ||
        item.title.toLowerCase() === product.title.toLowerCase();

      if (match) {
        const gross = item.qty * item.price;
        const profit = item.qty * (item.price - costPrice);

        salesEvents.push({
          id: `sale-${order.id}-${item.productId}`,
          orderId: order.id,
          orderDate: order.date,
          orderTime: order.time,
          customerName: order.customerName,
          city: order.city,
          state: order.state,
          size: item.size || product.sizes[0] || '4-5Y',
          quantity: item.qty,
          unitPrice: item.price,
          costPrice,
          grossAmount: gross,
          profitEarned: profit,
          paymentMethod: order.paymentMethod,
          status: order.status,
          trackingNumber: order.trackingNumber
        });

        if (order.status === 'returned') {
          returnEvents.push({
            id: `ret-${order.id}`,
            orderId: order.id,
            returnDate: order.date,
            customerName: order.customerName,
            city: order.city,
            state: order.state,
            size: item.size || '4-5Y',
            quantity: item.qty,
            refundAmount: gross,
            reason: 'Size exchange / Waistband too tight',
            condition: 'Restocked to Tiruppur inventory after steam press',
            lossImpact: Math.round(gross * 0.12) // reverse courier + packaging fee
          });
        }
      }
    });
  });

  // 2. Synthesize remaining historical sales up to product.unitsSold (deterministic based on product ID)
  const targetUnitsSold = Math.max(product.unitsSold || 25, salesEvents.reduce((acc, s) => acc + s.quantity, 0));
  let currentUnitsCount = salesEvents.reduce((acc, s) => acc + s.quantity, 0);

  // Deterministic seed based on product ID string
  let seed = 0;
  for (let i = 0; i < product.id.length; i++) {
    seed = (seed * 31 + product.id.charCodeAt(i)) % 10000;
  }

  const sizes = product.sizes && product.sizes.length > 0 ? product.sizes : ['2-3Y', '4-5Y', '6-7Y', '8-9Y'];

  // Days progression backwards from late October 2026
  let dayOffset = 1;
  let synthIdx = 1;

  while (currentUnitsCount < targetUnitsSold && synthIdx <= 45) {
    const custIdx = (seed + synthIdx * 7) % SAMPLE_CUSTOMERS.length;
    const cust = SAMPLE_CUSTOMERS[custIdx];
    const sizeIdx = (seed + synthIdx * 3) % sizes.length;
    const size = sizes[sizeIdx];
    const qty = 1 + ((seed + synthIdx) % 3 === 0 ? 1 : 0); // mostly 1, occasionally 2
    const actualQty = Math.min(qty, targetUnitsSold - currentUnitsCount);

    // Calculate dates backwards (Aug 15 - Oct 28, 2026)
    const baseDate = new Date(2026, 9, 28); // Oct 28, 2026
    baseDate.setDate(baseDate.getDate() - dayOffset);
    const dateStr = baseDate.toISOString().split('T')[0];
    const hour = 9 + ((seed + synthIdx * 2) % 11);
    const minute = ((seed * 7 + synthIdx * 13) % 60).toString().padStart(2, '0');
    const timeStr = `${hour > 12 ? hour - 12 : hour}:${minute} ${hour >= 12 ? 'PM' : 'AM'}`;

    const orderNum = 89350 - synthIdx;
    const orderId = `#XP-${orderNum}`;
    const isReturned = (seed + synthIdx) % 18 === 0; // ~5.5% return frequency

    const gross = actualQty * sellingPrice;
    const profit = actualQty * unitMargin;

    salesEvents.push({
      id: `synth-sale-${orderNum}`,
      orderId,
      orderDate: dateStr,
      orderTime: timeStr,
      customerName: cust.name,
      city: cust.city,
      state: cust.state,
      size,
      quantity: actualQty,
      unitPrice: sellingPrice,
      costPrice,
      grossAmount: gross,
      profitEarned: profit,
      paymentMethod: (seed + synthIdx) % 3 === 0 ? 'upi' : (seed + synthIdx) % 3 === 1 ? 'card' : 'cod',
      status: isReturned ? 'returned' : 'delivered',
      trackingNumber: `BLUEDART-88219${String(orderNum).slice(-3)}`
    });

    if (isReturned) {
      const returnDateObj = new Date(baseDate);
      returnDateObj.setDate(returnDateObj.getDate() + 2);
      const returnDateStr = returnDateObj.toISOString().split('T')[0];
      const reasonIdx = (seed + synthIdx) % RETURN_REASONS.length;

      returnEvents.push({
        id: `synth-ret-${orderNum}`,
        orderId,
        returnDate: returnDateStr,
        customerName: cust.name,
        city: cust.city,
        state: cust.state,
        size,
        quantity: actualQty,
        refundAmount: gross,
        reason: RETURN_REASONS[reasonIdx],
        condition: '100% Cotton Bio-wash intact, sanitized and restocked',
        lossImpact: Math.round(gross * 0.12) + 65
      });
    }

    currentUnitsCount += actualQty;
    dayOffset += 1 + ((seed + synthIdx) % 2);
    synthIdx++;
  }

  // Sort sales events newest first
  salesEvents.sort((a, b) => b.orderDate.localeCompare(a.orderDate) || b.orderTime.localeCompare(a.orderTime));
  returnEvents.sort((a, b) => b.returnDate.localeCompare(a.returnDate));

  // Compute final aggregates
  const totalUnitsSold = salesEvents.reduce((acc, s) => acc + s.quantity, 0);
  const unitsReturned = returnEvents.reduce((acc, r) => acc + r.quantity, 0);
  const netUnitsDelivered = Math.max(0, totalUnitsSold - unitsReturned);
  const returnRatePercent = totalUnitsSold > 0 ? Number(((unitsReturned / totalUnitsSold) * 100).toFixed(1)) : 0;

  const grossRevenue = totalUnitsSold * sellingPrice;
  const cogs = totalUnitsSold * costPrice;
  const totalRefunds = unitsReturned * sellingPrice;
  const totalReturnLosses = returnEvents.reduce((acc, r) => acc + r.lossImpact, 0);
  
  // Net profit = Gross Revenue - Total COGS - Refunded Value - Logistics loss
  const netProfit = Math.max(0, (netUnitsDelivered * unitMargin) - totalReturnLosses);

  const currentStock = product.stockTotal || 0;
  const inventoryCostValue = currentStock * costPrice;
  const inventoryRetailValue = currentStock * sellingPrice;

  // Monthly breakdown calculation
  const monthsMap: Record<string, { units: number; revenue: number; profit: number }> = {
    'Aug 2026': { units: 0, revenue: 0, profit: 0 },
    'Sep 2026': { units: 0, revenue: 0, profit: 0 },
    'Oct 2026': { units: 0, revenue: 0, profit: 0 }
  };

  salesEvents.forEach((ev) => {
    const monthKey = ev.orderDate.startsWith('2026-08')
      ? 'Aug 2026'
      : ev.orderDate.startsWith('2026-09')
      ? 'Sep 2026'
      : 'Oct 2026';

    if (monthsMap[monthKey]) {
      monthsMap[monthKey].units += ev.quantity;
      monthsMap[monthKey].revenue += ev.grossAmount;
      monthsMap[monthKey].profit += ev.profitEarned;
    }
  });

  const monthlyBreakdown = Object.entries(monthsMap).map(([month, data]) => ({
    month,
    units: data.units,
    revenue: data.revenue,
    profit: Math.round(data.profit * 0.94) // slight adjustment for returns
  }));

  return {
    productId: product.id,
    sku: product.sku,
    title: product.title,
    category: product.category,
    subcategory,
    image: product.image,
    unitsSold: totalUnitsSold,
    unitsReturned,
    netUnitsDelivered,
    returnRatePercent,
    sellingPrice,
    costPrice,
    unitMargin,
    unitMarginPercent,
    grossRevenue,
    cogs,
    totalRefunds,
    netProfit,
    currentStock,
    inventoryCostValue,
    inventoryRetailValue,
    salesEvents,
    returnEvents,
    monthlyBreakdown
  };
}
