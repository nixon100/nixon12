import { Product, ProductReview, ProductSpecSection, ProductColor } from '../types';

export interface SizeMeasurement {
  size: string;
  age: string;
  chestInches: number;
  chestCm: number;
  lengthInches: number;
  lengthCm: number;
  sleeveInches: number;
  sleeveCm: number;
  shoulderInches: number;
  shoulderCm: number;
}

export const standardSizeChart: SizeMeasurement[] = [
  { size: '2-3Y', age: '2 - 3 Years', chestInches: 22, chestCm: 56, lengthInches: 15, lengthCm: 38, sleeveInches: 12, sleeveCm: 30, shoulderInches: 9.5, shoulderCm: 24 },
  { size: '4-5Y', age: '4 - 5 Years', chestInches: 24, chestCm: 61, lengthInches: 17, lengthCm: 43, sleeveInches: 14, sleeveCm: 35, shoulderInches: 10.5, shoulderCm: 26 },
  { size: '6-7Y', age: '6 - 7 Years', chestInches: 26, chestCm: 66, lengthInches: 19, lengthCm: 48, sleeveInches: 16, sleeveCm: 40, shoulderInches: 11.5, shoulderCm: 29 },
  { size: '8-9Y', age: '8 - 9 Years', chestInches: 28, chestCm: 71, lengthInches: 21, lengthCm: 53, sleeveInches: 18, sleeveCm: 45, shoulderInches: 12.5, shoulderCm: 31 },
  { size: '10-12Y', age: '10 - 12 Years', chestInches: 31, chestCm: 78, lengthInches: 23, lengthCm: 58, sleeveInches: 20, sleeveCm: 50, shoulderInches: 13.5, shoulderCm: 34 },
  { size: 'S', age: '6 - 7 Years (Small)', chestInches: 34, chestCm: 86, lengthInches: 25, lengthCm: 63, sleeveInches: 22, sleeveCm: 56, shoulderInches: 15, shoulderCm: 38 },
  { size: 'M', age: '8 - 10 Years (Medium)', chestInches: 36, chestCm: 91, lengthInches: 26, lengthCm: 66, sleeveInches: 23, sleeveCm: 58, shoulderInches: 16, shoulderCm: 40 },
  { size: 'L', age: '11 - 13 Years (Large)', chestInches: 38, chestCm: 96, lengthInches: 27, lengthCm: 68, sleeveInches: 24, sleeveCm: 61, shoulderInches: 17, shoulderCm: 43 },
  { size: 'XL', age: '14 - 16 Years (X-Large)', chestInches: 40, chestCm: 101, lengthInches: 28, lengthCm: 71, sleeveInches: 25, sleeveCm: 63, shoulderInches: 18, shoulderCm: 45 },
  { size: 'XXL', age: '16+ Years (2X-Large)', chestInches: 42, chestCm: 106, lengthInches: 29, lengthCm: 73, sleeveInches: 26, sleeveCm: 66, shoulderInches: 19, shoulderCm: 48 },
];

export interface DeliveryCheckResult {
  pincode: string;
  isDeliverable: boolean;
  city: string;
  state: string;
  deliveryDateText: string;
  shippingFee: number;
  carrier: string;
  hub: string;
}

export function checkDeliveryPincode(pincode: string): DeliveryCheckResult {
  const cleanPin = pincode.trim();
  const isValid = /^\d{6}$/.test(cleanPin);

  if (!isValid) {
    return {
      pincode: cleanPin,
      isDeliverable: false,
      city: 'Unknown',
      state: 'India',
      deliveryDateText: 'Please enter a valid 6-digit postal PIN code',
      shippingFee: 0,
      carrier: 'BlueDart Express',
      hub: 'Tiruppur Central Hub'
    };
  }

  // Calculate simulated delivery day (Tomorrow or +2 days)
  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + (cleanPin.startsWith('6') ? 1 : 2));
  const options: Intl.DateTimeFormatOptions = { weekday: 'short', month: 'short', day: 'numeric' };
  const formattedDate = tomorrow.toLocaleDateString('en-IN', options);

  let city = 'Metro Region';
  let state = 'Tamil Nadu';
  if (cleanPin.startsWith('641')) {
    city = 'Tiruppur / Coimbatore';
    state = 'Tamil Nadu';
  } else if (cleanPin.startsWith('600')) {
    city = 'Chennai';
    state = 'Tamil Nadu';
  } else if (cleanPin.startsWith('560')) {
    city = 'Bengaluru';
    state = 'Karnataka';
  } else if (cleanPin.startsWith('400')) {
    city = 'Mumbai';
    state = 'Maharashtra';
  } else if (cleanPin.startsWith('110')) {
    city = 'New Delhi';
    state = 'Delhi NCR';
  } else if (cleanPin.startsWith('500')) {
    city = 'Hyderabad';
    state = 'Telangana';
  } else {
    city = 'Tier 1/2 Hub';
    state = 'India';
  }

  return {
    pincode: cleanPin,
    isDeliverable: true,
    city,
    state,
    deliveryDateText: `Delivery by ${formattedDate}, before 9:00 PM`,
    shippingFee: 0,
    carrier: 'BlueDart Air Express (Direct from Tiruppur)',
    hub: 'Tiruppur Central Facility #4'
  };
}

export function getCompleteProduct(product: Product): Product {
  // If product already has specs and reviews, use them
  if (product.specs && product.reviews && product.highlights && product.images) {
    return product;
  }

  // Generate rich images gallery if only 1 image exists
  const defaultGallery = [
    product.image,
    'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?q=80&w=800&auto=format&fit=crop',
    'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?q=80&w=800&auto=format&fit=crop'
  ];

  const defaultColors: ProductColor[] = [
    { name: 'Classic Black', hex: '#18181B' },
    { name: 'Navy Blue', hex: '#1E293B' },
    { name: 'Heather Grey', hex: '#94A3B8' },
    { name: 'Olive Green', hex: '#3F4E3C' },
    { name: 'Crimson Maroon', hex: '#7F1D1D' }
  ];

  const defaultHighlights = [
    `Fabric: 100% Pure Combed Tiruppur Cotton (Skin-safe & Bio-washed)`,
    `Sleeve & Fit: Regular Comfort Fit tailored specifically for Indian climate`,
    `Pattern & Design: Refined minimalist detailing with reinforced double-needle seams`,
    `Hypoallergenic: Tested zero-itch seams and printed heat-seal interior wash tags`,
    `Care: Machine wash cold with like colors, gentle tumble dry`
  ];

  const defaultSpecs: ProductSpecSection[] = [
    {
      title: 'In The Box',
      items: [
        { label: 'Sales Package', value: `1 N ${product.title}` },
        { label: 'Pack of', value: '1' }
      ]
    },
    {
      title: 'General Details',
      items: [
        { label: 'Brand', value: product.brand || 'XAPIC Kids Tiruppur' },
        { label: 'Style Code', value: product.sku || `XAP-${product.id.toUpperCase()}-2026` },
        { label: 'Ideal For', value: `${product.genderLabel} / Unisex Kids` },
        { label: 'Fit', value: 'Regular / Comfort Fit' },
        { label: 'Fabric', value: product.fabric || '100% Combed Cotton' },
        { label: 'Neck', value: 'Round Neck / Ribbed Collar' },
        { label: 'Sleeve', value: 'Full Sleeve / Comfort Hem' },
        { label: 'Pattern', value: product.tag || 'Solid / Graphic Minimal' },
        { label: 'Suitable For', value: 'Western Wear, Daily Casual, Festive' },
        { label: 'Reversible', value: 'No' },
        { label: 'Hooded', value: 'No' },
        { label: 'Closure', value: 'Slip-on / Elastic' }
      ]
    },
    {
      title: 'Fabric & Care Information',
      items: [
        { label: 'Fabric Composition', value: product.fabric || 'Pure Combed Long-Staple Cotton' },
        { label: 'Fabric Weight', value: `${product.gsm || 220} GSM Heavyweight Durable Knit` },
        { label: 'Pre-Wash Condition', value: 'Enzyme Bio-Washed (Anti-Shrink Guarantee)' },
        { label: 'Fabric Care', value: 'Machine wash at 30°C, Wash inside out with mild detergent, Do not bleach, Warm iron on reverse' }
      ]
    },
    {
      title: 'Manufacturing & Compliance',
      items: [
        { label: 'Country of Origin', value: 'India' },
        { label: 'Manufacturer', value: 'XAPIC Apparels Private Limited, Unit #4, Avinashi Road, Tiruppur, Tamil Nadu - 641603' },
        { label: 'Packer', value: 'XAPIC Logistics Center, Tiruppur SME Cluster Hub #XP-882' },
        { label: 'Net Quantity', value: '1 Piece' },
        { label: 'Customer Care', value: 'support@xapickids.com | +91 98421 88200' }
      ]
    }
  ];

  const defaultReviews: ProductReview[] = [
    {
      id: 'rev-1',
      author: 'Karthik Raja',
      location: 'Coimbatore, Tamil Nadu',
      rating: 5,
      date: '3 days ago',
      title: 'Mindblowing quality! True to Tiruppur knitwear legacy',
      comment: 'Super soft material with perfect elasticity on cuffs. My son wore it the entire evening without scratching his neck. The graphic print and stitching look just like international brands.',
      verifiedBuyer: true,
      helpfulCount: 42,
      sizeBought: product.sizes[0],
      fitFeedback: 'True to size',
      images: [
        'https://images.unsplash.com/photo-1543163521-1bf539c55dd2?q=80&w=400&auto=format&fit=crop'
      ]
    },
    {
      id: 'rev-2',
      author: 'Priya Sundaresan',
      location: 'Chennai, Tamil Nadu',
      rating: 5,
      date: '1 week ago',
      title: 'Unbelievable price & genuine fabric feel',
      comment: 'Bought this based on recommendations. Fabric is thick yet breathable (around 240 GSM). Washed it in automatic washing machine and zero color bleeding or shrink. Highly recommended!',
      verifiedBuyer: true,
      helpfulCount: 28,
      sizeBought: product.sizes[1] || product.sizes[0],
      fitFeedback: 'True to size',
      images: [
        'https://images.unsplash.com/photo-1516257984-b1b4d707412e?q=80&w=400&auto=format&fit=crop'
      ]
    },
    {
      id: 'rev-3',
      author: 'Senthil Kumar V.',
      location: 'Tiruppur, Tamil Nadu',
      rating: 4,
      date: '2 weeks ago',
      title: 'Direct mill pricing gives amazing value',
      comment: 'Being in Tiruppur textile industry myself, I can verify the combed yarn used is top tier. Seam reinforcement at the shoulder prevents shape loss. Delivery was next day.',
      verifiedBuyer: true,
      helpfulCount: 19,
      sizeBought: product.sizes[2] || product.sizes[0],
      fitFeedback: 'True to size'
    },
    {
      id: 'rev-4',
      author: 'Anitha Ramesh',
      location: 'Bengaluru, Karnataka',
      rating: 5,
      date: '3 weeks ago',
      title: 'Great fit and trendy graphic styling',
      comment: 'Kids love the modern streetwear look. The ribbing around collar stays firm after multiple washes. Will be ordering two more colors.',
      verifiedBuyer: true,
      helpfulCount: 15,
      sizeBought: product.sizes[0],
      fitFeedback: 'True to size',
      images: [
        'https://images.unsplash.com/photo-1576995853123-5a10305d93c0?q=80&w=400&auto=format&fit=crop'
      ]
    }
  ];

  return {
    ...product,
    brand: product.brand || 'XAPIC Kids Tiruppur',
    images: product.images || defaultGallery,
    colors: product.colors || defaultColors,
    highlights: product.highlights || defaultHighlights,
    specs: product.specs || defaultSpecs,
    reviews: product.reviews || defaultReviews,
    longDescription: product.longDescription || `${product.description} Handcrafted at our state-of-the-art Tiruppur knitwear mill with high-grade combed yarn. Designed specifically for active kids, featuring stretch memory hems, anti-pill finish, and skin-friendly natural dyes.`,
    ratingsBreakdown: product.ratingsBreakdown || {
      5: Math.round(product.reviewsCount * 0.64),
      4: Math.round(product.reviewsCount * 0.22),
      3: Math.round(product.reviewsCount * 0.08),
      2: Math.round(product.reviewsCount * 0.03),
      1: Math.round(product.reviewsCount * 0.03)
    },
    featureRatings: product.featureRatings || [
      { name: 'Fabric & Softness', score: 4.6 },
      { name: 'Value for Money', score: 4.8 },
      { name: 'Fit & Comfort', score: 4.4 },
      { name: 'Durability / Stitching', score: 4.7 }
    ]
  };
}
