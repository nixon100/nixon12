import { products } from './products';
import { VendorProduct, VendorOrder, PayoutRecord, VendorNotification } from '../types';

/* Fabric and GSM assignment map for Tiruppur manufacturing */
const fabricSpecs: Record<string, { fabric: string; gsm: number; costPrice: number }> = {
  sw1: { fabric: '260 GSM Combed Cotton Fleece with Peach Finish', gsm: 260, costPrice: 155 },
  b1: { fabric: 'European Linen Blend & Coconut Buttons', gsm: 220, costPrice: 380 },
  b2: { fabric: 'Combed Cotton Chino Twill', gsm: 240, costPrice: 290 },
  b3: { fabric: 'Pure Combed Honeycomb Waffle Knit', gsm: 280, costPrice: 420 },
  b4: { fabric: 'Yarn-Dyed Long Staple Cotton Jersey', gsm: 200, costPrice: 230 },
  b5: { fabric: '6.5oz Soft Enzyme-Washed Denim', gsm: 260, costPrice: 510 },
  b6: { fabric: 'Heavy Cotton Twill with Reinforced Panels', gsm: 250, costPrice: 360 },
  b7: { fabric: 'Natural Slub Cotton with MOP Buttons', gsm: 190, costPrice: 450 },
  b8: { fabric: 'Micro-Terry Moisture Absorbing Cotton', gsm: 230, costPrice: 310 },
  b9: { fabric: '100% Long-Staple Cotton Oxford Weave', gsm: 210, costPrice: 400 },
  b10: { fabric: 'Authentic 5-Pocket Stretch Denim', gsm: 300, costPrice: 430 },
  b11: { fabric: 'Unbrushed Loopback French Terry', gsm: 320, costPrice: 490 },
  b12: { fabric: '2x2 Stretch Ribbed Combed Cotton', gsm: 210, costPrice: 250 },
  b13: { fabric: 'Pure Woven Linen Tailored Suiting', gsm: 230, costPrice: 680 },
  b14: { fabric: 'Dense Poplin Weather-Resistant Cotton', gsm: 180, costPrice: 540 },
  b15: { fabric: 'Heavyweight Loopback Organic Terry', gsm: 290, costPrice: 340 },

  g1: { fabric: 'Broderie Anglaise Eyelet with Cotton Voile', gsm: 180, costPrice: 540 },
  g2: { fabric: 'Micro-Ribbed Combed Cotton with Lettuce Edge', gsm: 190, costPrice: 210 },
  g3: { fabric: '3-Ply Featherweight Botanical Muslin', gsm: 140, costPrice: 380 },
  g4: { fabric: 'Organic Washed Flax Linen', gsm: 220, costPrice: 480 },
  g5: { fabric: 'Airy Openwork Pointelle Combed Yarn', gsm: 230, costPrice: 410 },
  g6: { fabric: 'Mulberry Silk & Multi-Layer Lawn Tulle', gsm: 260, costPrice: 790 },
  g7: { fabric: 'Hand-Gathered Cotton Lawn Smocking', gsm: 170, costPrice: 440 },
  g8: { fabric: 'Lightweight Washed Cotton Denim Twill', gsm: 210, costPrice: 370 },
  g9: { fabric: 'Kalidar Slub Cotton with Organza Dupatta', gsm: 180, costPrice: 710 },
  g10: { fabric: 'Pure Cotton Poplin with Botanical Hand-Knots', gsm: 160, costPrice: 290 },
  g11: { fabric: 'Lightweight Cotton Lawn with Built-in Bloomer', gsm: 150, costPrice: 270 },
  g12: { fabric: 'GOTS Organic Interlock Cotton with Snaps', gsm: 200, costPrice: 330 },
  g13: { fabric: 'Double-Sided Floral Quilted Cotton', gsm: 280, costPrice: 510 },
  g14: { fabric: 'Stain-Resistant Combed Poly-Cotton Twill', gsm: 240, costPrice: 380 },
  g15: { fabric: 'Breezy Washed Cotton with Paperbag Waist', gsm: 180, costPrice: 250 },
};

/* Seed 30 Vendor Products with initial size distributions */
export const initialVendorProducts: VendorProduct[] = products.map((p, index) => {
  if ((p as VendorProduct).costPrice && (p as VendorProduct).sizeStock) {
    return p as VendorProduct;
  }
  const spec = fabricSpecs[p.id] || { fabric: '100% Combed Cotton Single Jersey', gsm: 200, costPrice: Math.round(p.price * 0.42) };
  
  // Realistic inventory distribution across sizes
  const sizeStock: Record<string, number> = {};
  let totalStock = 0;
  
  p.sizes.forEach((size, sIdx) => {
    // Generate realistic stock: some low, some high
    let qty = 15 + Math.floor(Math.sin(index * 3 + sIdx * 7) * 12 + 18);
    if (index === 0 && size === '8-9Y') qty = 4; // trigger low stock alert
    if (index === 6 && size === '2-3Y') qty = 2; // low stock
    if (index === 15 && size === '2-3Y') qty = 5; // low stock
    if (index === 25) qty = 0; // out of stock simulation
    sizeStock[size] = Math.max(0, qty);
    totalStock += Math.max(0, qty);
  });

  const skuPrefix = p.category === 'boys' ? 'XAP-B' : 'XAP-G';
  const skuNumber = String(index + 1).padStart(2, '0');
  const skuSuffix = p.sizes[0].replace('-', '');
  const sku = `${skuPrefix}${skuNumber}-${p.tag.slice(0, 3).toUpperCase()}`;

  const unitsSold = 45 + Math.floor(Math.abs(Math.sin(index * 5) * 120 + index * 6));

  return {
    ...p,
    sku,
    costPrice: spec.costPrice,
    fabric: spec.fabric,
    gsm: spec.gsm,
    stockTotal: totalStock,
    sizeStock,
    status: index === 25 ? 'draft' : 'active',
    unitsSold,
    batchNumber: `TP-BATCH-2026-${String(index + 101)}`,
    createdAt: '2026-08-15',
  };
});

/* 12 Realistic Recent Vendor Orders from Parents across Indian Metros & Hubs */
export const initialVendorOrders: VendorOrder[] = [
  {
    id: '#XP-89410',
    date: '2026-09-23',
    time: '09:42 AM',
    customerName: 'Ananya S. Iyer',
    phone: '+91 98402 11234',
    city: 'Chennai',
    state: 'Tamil Nadu',
    address: 'Flat 302, Green Meadows, Besant Nagar',
    pincode: '600090',
    items: [
      {
        productId: 'g1',
        title: 'Broderie Anglaise Tiered Midi Dress',
        sku: 'XAP-G16-BES',
        size: '4-5Y',
        qty: 1,
        price: 1299,
        fabric: 'Broderie Anglaise Eyelet (180 GSM)',
        image: 'https://images.unsplash.com/photo-1621452773781-0f992fd1f5c1?q=80&w=700&auto=format&fit=crop'
      },
      {
        productId: 'g2',
        title: 'Ribbed Lettuce-Edge Organic Top',
        sku: 'XAP-G17-100',
        size: '4-5Y',
        qty: 1,
        price: 499,
        fabric: 'Micro-Ribbed Combed Cotton (190 GSM)',
        image: 'https://images.unsplash.com/photo-1518831959646-742c3a14ebf7?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1798,
    paymentMethod: 'upi',
    status: 'pending',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219472',
    labelGenerated: false,
    packageWeight: '0.42 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89409',
    date: '2026-09-23',
    time: '08:15 AM',
    customerName: 'Raghavan Pillai',
    phone: '+91 94441 55678',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    address: '14, Avinashi Road, Peelamedu',
    pincode: '641004',
    items: [
      {
        productId: 'b1',
        title: 'Linen Blend Cuban Collar Shirt',
        sku: 'XAP-B01-100',
        size: '6-7Y',
        qty: 2,
        price: 899,
        fabric: 'European Linen Blend (220 GSM)',
        image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1798,
    paymentMethod: 'card',
    status: 'pending',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219468',
    labelGenerated: true,
    packageWeight: '0.48 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89408',
    date: '2026-09-22',
    time: '07:30 PM',
    customerName: 'Deepa Hegde',
    phone: '+91 98801 88765',
    city: 'Bengaluru',
    state: 'Karnataka',
    address: 'Villa 12, Palm Meadows, Whitefield',
    pincode: '560066',
    items: [
      {
        productId: 'b7',
        title: 'Mandarin Collar Festive Kurta',
        sku: 'XAP-B07-FES',
        size: '4-5Y',
        qty: 1,
        price: 1099,
        fabric: 'Natural Slub Cotton (190 GSM)',
        image: 'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?q=80&w=700&auto=format&fit=crop'
      },
      {
        productId: 'b2',
        title: 'Organic Cotton Chino Shorts',
        sku: 'XAP-B02-BES',
        size: '4-5Y',
        qty: 1,
        price: 699,
        fabric: 'Combed Cotton Chino Twill (240 GSM)',
        image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1798,
    paymentMethod: 'upi',
    status: 'in_transit',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219455',
    labelGenerated: true,
    packageWeight: '0.52 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89407',
    date: '2026-09-22',
    time: '04:18 PM',
    customerName: 'Vikramaditya Shinde',
    phone: '+91 98220 99432',
    city: 'Pune',
    state: 'Maharashtra',
    address: 'B-604, Godrej Infinity, Keshav Nagar',
    pincode: '411036',
    items: [
      {
        productId: 'g6',
        title: 'Mulberry Silk & Tulle Party Gown',
        sku: 'XAP-G21-FES',
        size: '6-7Y',
        qty: 1,
        price: 1899,
        fabric: 'Mulberry Silk & Tulle (260 GSM)',
        image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1899,
    paymentMethod: 'card',
    status: 'in_transit',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219441',
    labelGenerated: true,
    packageWeight: '0.65 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89406',
    date: '2026-09-22',
    time: '02:05 PM',
    customerName: 'Sneha Patel',
    phone: '+91 98980 33211',
    city: 'Ahmedabad',
    state: 'Gujarat',
    address: 'Rowhouse 8, Shivalik Park, Satellite',
    pincode: '380015',
    items: [
      {
        productId: 'b3',
        title: 'Waffle Knit Crewneck Pullover',
        sku: 'XAP-B03-AUT',
        size: '6-7Y',
        qty: 1,
        price: 999,
        fabric: 'Combed Waffle Knit (280 GSM)',
        image: 'https://images.unsplash.com/photo-1471286174890-9c112ffca56a?q=80&w=700&auto=format&fit=crop'
      },
      {
        productId: 'b15',
        title: 'Structured Pure Cotton Joggers',
        sku: 'XAP-B15-EVE',
        size: '6-7Y',
        qty: 1,
        price: 799,
        fabric: 'Heavyweight Loopback Terry (290 GSM)',
        image: 'https://images.unsplash.com/photo-1519689680058-324335c77eba?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1798,
    paymentMethod: 'upi',
    status: 'in_transit',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219430',
    labelGenerated: true,
    packageWeight: '0.70 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89405',
    date: '2026-09-22',
    time: '11:12 AM',
    customerName: 'Karthik Narayanan',
    phone: '+91 97900 12890',
    city: 'Madurai',
    state: 'Tamil Nadu',
    address: '22, Alagar Kovil Main Road',
    pincode: '625002',
    items: [
      {
        productId: 'g3',
        title: 'Floral Print Soft Muslin Frock',
        sku: 'XAP-G18-GEN',
        size: '2-3Y',
        qty: 1,
        price: 899,
        fabric: '3-Ply Featherweight Muslin (140 GSM)',
        image: 'https://images.unsplash.com/photo-1543854589-ab90f8974a9c?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 899,
    paymentMethod: 'cod',
    status: 'delivered',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219419',
    labelGenerated: true,
    packageWeight: '0.30 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89404',
    date: '2026-09-21',
    time: '06:45 PM',
    customerName: 'Priya Mehra',
    phone: '+91 98111 67200',
    city: 'New Delhi',
    state: 'Delhi NCR',
    address: 'D-42, Greater Kailash 1',
    pincode: '110048',
    items: [
      {
        productId: 'b13',
        title: 'Tailored Linen Waistcoat & Short Set',
        sku: 'XAP-B13-FES',
        size: '4-5Y',
        qty: 1,
        price: 1599,
        fabric: 'Pure Woven Linen Suiting (230 GSM)',
        image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1599,
    paymentMethod: 'card',
    status: 'delivered',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219398',
    labelGenerated: true,
    packageWeight: '0.45 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89403',
    date: '2026-09-21',
    time: '03:10 PM',
    customerName: 'Gautam Varma',
    phone: '+91 99499 88123',
    city: 'Hyderabad',
    state: 'Telangana',
    address: 'Plot 48, Jubilee Hills Road No. 36',
    pincode: '500033',
    items: [
      {
        productId: 'g9',
        title: 'Traditional Festive Anarkali Set',
        sku: 'XAP-G24-FES',
        size: '6-7Y',
        qty: 1,
        price: 1699,
        fabric: 'Kalidar Slub Cotton with Organza (180 GSM)',
        image: 'https://images.unsplash.com/photo-1583391733956-3750e0ff4e8b?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1699,
    paymentMethod: 'upi',
    status: 'in_transit',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219380',
    labelGenerated: true,
    packageWeight: '0.55 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89402',
    date: '2026-09-21',
    time: '10:04 AM',
    customerName: 'Meenakshi Sundaram',
    phone: '+91 94861 22901',
    city: 'Tiruchirappalli',
    state: 'Tamil Nadu',
    address: '7B, Cantonment Promenade Road',
    pincode: '620001',
    items: [
      {
        productId: 'b4',
        title: 'Striped Breton Long Sleeve Tee',
        sku: 'XAP-B04-EVE',
        size: '2-3Y',
        qty: 1,
        price: 549,
        fabric: 'Yarn-Dyed Long Staple Cotton (200 GSM)',
        image: 'https://images.unsplash.com/photo-1508873535684-277a3cbcc4e8?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 549,
    paymentMethod: 'upi',
    status: 'returned',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219365',
    labelGenerated: true,
    packageWeight: '0.25 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89401',
    date: '2026-09-20',
    time: '05:30 PM',
    customerName: 'Sunil Menon',
    phone: '+91 98470 54321',
    city: 'Kochi',
    state: 'Kerala',
    address: 'Penthouse 14, Marina Bay, Marine Drive',
    pincode: '682031',
    items: [
      {
        productId: 'g4',
        title: 'Linen Pinafore Dungaree Jumpsuit',
        sku: 'XAP-G19-EDI',
        size: '4-5Y',
        qty: 1,
        price: 1149,
        fabric: 'Organic Washed Flax Linen (220 GSM)',
        image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8?q=80&w=700&auto=format&fit=crop'
      },
      {
        productId: 'g5',
        title: 'Pastel Pointelle Knit Cardigan',
        sku: 'XAP-G20-AUT',
        size: '4-5Y',
        qty: 1,
        price: 999,
        fabric: 'Airy Openwork Pointelle Knit (230 GSM)',
        image: 'https://images.unsplash.com/photo-1476234251651-f353703a034d?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 2148,
    paymentMethod: 'card',
    status: 'in_transit',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219340',
    labelGenerated: true,
    packageWeight: '0.62 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89400',
    date: '2026-09-20',
    time: '01:15 PM',
    customerName: 'Aditi Deshmukh',
    phone: '+91 98200 44908',
    city: 'Mumbai',
    state: 'Maharashtra',
    address: 'Flat 1802, Oberoi Sky Heights, Lokhandwala',
    pincode: '400053',
    items: [
      {
        productId: 'b5',
        title: 'Lightweight Denim Utility Overshirt',
        sku: 'XAP-B05-NEW',
        size: '8-9Y',
        qty: 1,
        price: 1199,
        fabric: 'Soft Enzyme-Washed Denim (260 GSM)',
        image: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 1199,
    paymentMethod: 'upi',
    status: 'pending',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219322',
    labelGenerated: false,
    packageWeight: '0.40 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  },
  {
    id: '#XP-89399',
    date: '2026-09-20',
    time: '11:00 AM',
    customerName: 'Rajesh K. Singhania',
    phone: '+91 93301 77219',
    city: 'Kolkata',
    state: 'West Bengal',
    address: '14/2, Ballygunge Circular Road',
    pincode: '700019',
    items: [
      {
        productId: 'b10',
        title: 'Vintage Wash Straight Denim Jeans',
        sku: 'XAP-B10-BES',
        size: '8-9Y',
        qty: 1,
        price: 999,
        fabric: 'Authentic 5-Pocket Stretch Denim (300 GSM)',
        image: 'https://images.unsplash.com/photo-1514315384763-ba401779410f?q=80&w=700&auto=format&fit=crop'
      }
    ],
    totalAmount: 999,
    paymentMethod: 'card',
    status: 'pending',
    shippingCarrier: 'BlueDart Express Air',
    trackingNumber: 'BLUEDART-88219310',
    labelGenerated: false,
    packageWeight: '0.45 kg',
    dispatchHub: 'Tiruppur Central Mill #1'
  }
];

/* Tiruppur Mill Weekly Settlement & Payout Records */
export const initialPayoutRecords: PayoutRecord[] = [
  {
    id: 'PAY-2026-W38',
    payoutDate: '2026-09-26',
    cyclePeriod: '16 Sep - 22 Sep 2026',
    grossAmount: 342800,
    platformFee: 27424,
    gstOnFee: 4936,
    tds: 3428,
    netSettled: 307012,
    status: 'scheduled',
    utrNumber: 'PENDING_FRIDAY_CLEARANCE'
  },
  {
    id: 'PAY-2026-W37',
    payoutDate: '2026-09-19',
    cyclePeriod: '09 Sep - 15 Sep 2026',
    grossAmount: 412500,
    platformFee: 33000,
    gstOnFee: 5940,
    tds: 4125,
    netSettled: 369435,
    status: 'completed',
    utrNumber: 'HDFCR520260919008891'
  },
  {
    id: 'PAY-2026-W36',
    payoutDate: '2026-09-12',
    cyclePeriod: '02 Sep - 08 Sep 2026',
    grossAmount: 388900,
    platformFee: 31112,
    gstOnFee: 5600,
    tds: 3889,
    netSettled: 348299,
    status: 'completed',
    utrNumber: 'HDFCR520260912004562'
  },
  {
    id: 'PAY-2026-W35',
    payoutDate: '2026-09-05',
    cyclePeriod: '26 Aug - 01 Sep 2026',
    grossAmount: 364200,
    platformFee: 29136,
    gstOnFee: 5244,
    tds: 3642,
    netSettled: 326178,
    status: 'completed',
    utrNumber: 'HDFCR520260905007781'
  }
];

/* Real-time Notifications for Vendors */
export const initialVendorNotifications: VendorNotification[] = [
  {
    id: 'notif-1',
    title: 'Low Stock Alert (4 pieces left)',
    message: 'Style "Linen Blend Cuban Collar Shirt" size 8-9Y has only 4 pieces remaining at Tiruppur Unit 1.',
    type: 'stock',
    timestamp: '18 mins ago',
    read: false,
    actionUrl: 'products'
  },
  {
    id: 'notif-2',
    title: 'High Priority Order Received',
    message: 'New order #XP-89410 from Chennai includes 2 items with express dispatch required before 2 PM today.',
    type: 'order',
    timestamp: '42 mins ago',
    read: false,
    actionUrl: 'orders'
  },
  {
    id: 'notif-3',
    title: 'Weekly Payout Cycle Ready',
    message: 'Estimated settlement of ₹3,07,012 for cycle 16-22 Sep is scheduled for Friday release to HDFC SME Account.',
    type: 'payout',
    timestamp: '3 hours ago',
    read: false,
    actionUrl: 'settlement'
  },
  {
    id: 'notif-4',
    title: 'Quality Audit Cleared',
    message: 'Tiruppur QMS passed batch TP-BATCH-2026-104 for Combed Twill with zero azo dye residue score.',
    type: 'quality',
    timestamp: '1 day ago',
    read: true,
  }
];

/* 30-Day Revenue & Daily Order Analytics Data */
export const dailyRevenueTrend = [
  { date: 'Aug 25', revenue: 42000, orders: 28, lastPeriod: 36000 },
  { date: 'Aug 27', revenue: 49500, orders: 34, lastPeriod: 39000 },
  { date: 'Aug 29', revenue: 53000, orders: 38, lastPeriod: 41000 },
  { date: 'Aug 31', revenue: 61000, orders: 42, lastPeriod: 46000 },
  { date: 'Sep 02', revenue: 58000, orders: 39, lastPeriod: 48000 },
  { date: 'Sep 04', revenue: 64200, orders: 44, lastPeriod: 52000 },
  { date: 'Sep 06', revenue: 71000, orders: 50, lastPeriod: 56000 },
  { date: 'Sep 08', revenue: 68500, orders: 46, lastPeriod: 54000 },
  { date: 'Sep 10', revenue: 74000, orders: 51, lastPeriod: 59000 },
  { date: 'Sep 12', revenue: 82000, orders: 56, lastPeriod: 63000 },
  { date: 'Sep 14', revenue: 79000, orders: 53, lastPeriod: 61000 },
  { date: 'Sep 16', revenue: 86400, orders: 59, lastPeriod: 68000 },
  { date: 'Sep 18', revenue: 91200, orders: 63, lastPeriod: 72000 },
  { date: 'Sep 20', revenue: 98500, orders: 68, lastPeriod: 76000 },
  { date: 'Sep 22', revenue: 104000, orders: 72, lastPeriod: 81000 },
];

/* Size Demand Analytics for Tiruppur Mills */
export const sizeDemandStats = [
  { size: '2-3Y', percentage: 22, units: 624, label: 'Toddlers & Preschool' },
  { size: '4-5Y', percentage: 34, units: 965, label: 'High Demand Peak' },
  { size: '6-7Y', percentage: 24, units: 682, label: 'Primary Grade' },
  { size: '8-9Y', percentage: 14, units: 398, label: 'Pre-teens' },
  { size: '10-12Y', percentage: 6, units: 171, label: 'Elder Kids' },
];

/* Top 5 Best Selling Apparel by Units */
export const topSellingGarments = [
  {
    id: 'g1',
    title: 'Broderie Anglaise Tiered Midi Dress',
    sku: 'XAP-G16-BES',
    category: 'Girls',
    unitsSold: 384,
    revenue: 498816,
    stockLeft: 48,
    image: 'https://images.unsplash.com/photo-1621452773781-0f992fd1f5c1?q=80&w=700&auto=format&fit=crop',
    fabric: '180 GSM Broderie Anglaise',
  },
  {
    id: 'b1',
    title: 'Linen Blend Cuban Collar Shirt',
    sku: 'XAP-B01-100',
    category: 'Boys',
    unitsSold: 342,
    revenue: 307458,
    stockLeft: 31,
    image: 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop',
    fabric: '220 GSM European Linen Blend',
  },
  {
    id: 'b2',
    title: 'Organic Cotton Chino Shorts',
    sku: 'XAP-B02-BES',
    category: 'Boys',
    unitsSold: 298,
    revenue: 208302,
    stockLeft: 56,
    image: 'https://images.unsplash.com/photo-1519457431-44ccd64a579b?q=80&w=700&auto=format&fit=crop',
    fabric: '240 GSM Combed Twill',
  },
  {
    id: 'g6',
    title: 'Mulberry Silk & Tulle Party Gown',
    sku: 'XAP-G21-FES',
    category: 'Girls',
    unitsSold: 265,
    revenue: 503235,
    stockLeft: 39,
    image: 'https://images.unsplash.com/photo-1518895949257-7621c3c786d7?q=80&w=700&auto=format&fit=crop',
    fabric: '260 GSM Silk & Tulle',
  },
  {
    id: 'b7',
    title: 'Mandarin Collar Festive Kurta',
    sku: 'XAP-B07-FES',
    category: 'Boys',
    unitsSold: 248,
    revenue: 272552,
    stockLeft: 42,
    image: 'https://images.unsplash.com/photo-1596870230751-ebdfce98ec42?q=80&w=700&auto=format&fit=crop',
    fabric: '190 GSM Natural Slub Cotton',
  },
];
