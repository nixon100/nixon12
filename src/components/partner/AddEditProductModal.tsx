import React, { useState, useEffect } from 'react';
import { 
  X, 
  Check, 
  Sparkles, 
  ChevronRight, 
  ChevronLeft, 
  Plus, 
  Trash2, 
  Package, 
  Layers, 
  ShieldCheck, 
  Info, 
  Factory, 
  Crown,
  Tag,
  Palette,
  CheckCircle2,
  AlertCircle,
  EyeOff,
  Eye
} from 'lucide-react';
import { VendorProduct, Gender, ProductSpecSection, ProductColor, ProductStatus } from '../../types';
import { getProductSubcategory, SUBCATEGORIES_BY_GENDER } from '../../data/categories';

interface AddEditProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  productToEdit?: VendorProduct | null;
  onSaveProduct: (product: VendorProduct) => void;
}

const standardSizes = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y', 'S', 'M', 'L', 'XL', 'XXL'];

// Default Tiruppur Presets for quick autofill
const TIRUPPUR_PRESETS = {
  brand: 'XAPIC Kids Tiruppur',
  fabric: '100% Pure Combed Cotton (Zero Synthetic Fillers)',
  gsm: 220,
  salesPackage: '1 N Pure Combed Cotton Knitwear',
  packOf: '1',
  fit: 'Regular / Comfort Fit',
  neck: 'Round Neck / Ribbed Collar',
  sleeve: 'Full Sleeve / Comfort Hem',
  pattern: 'Solid / Streetwear Minimal',
  closure: 'Slip-on / Elastic',
  suitableFor: 'Western Wear, Daily Casual, Festive',
  reversible: 'No',
  hooded: 'No',
  fabricComposition: '100% Pure Combed Long-Staple Cotton',
  fabricWeight: '220 GSM Heavyweight Durable Knit',
  preWashCondition: 'Enzyme Bio-Washed (Anti-Shrink Guarantee)',
  fabricCare: 'Machine wash at 30°C, Wash inside out with mild detergent, Do not bleach, Warm iron on reverse',
  countryOfOrigin: 'India',
  manufacturer: 'XAPIC Apparels Private Limited, Unit #4, Avinashi Road, Tiruppur, Tamil Nadu - 641603',
  packer: 'XAPIC Logistics Center, Tiruppur SME Cluster Hub #XP-882',
  netQuantity: '1 Piece',
  customerCare: 'support@xapickids.com | +91 98421 88200',
  highlights: [
    'Fabric: 100% Pure Combed Tiruppur Cotton (Skin-safe & Bio-washed)',
    'Sleeve & Fit: Regular Comfort Fit tailored specifically for Indian climate',
    'Pattern & Design: Refined minimalist detailing with reinforced double-needle seams',
    'Hypoallergenic: Tested zero-itch seams and printed heat-seal interior wash tags',
    'Care: Machine wash cold with like colors, gentle tumble dry'
  ],
  colors: [
    { name: 'Tiruppur Teal', hex: '#0B4A56' },
    { name: 'Warm Amber', hex: '#F59E0B' },
    { name: 'Classic Black', hex: '#18181B' },
    { name: 'Heather Grey', hex: '#94A3B8' }
  ]
};

export const AddEditProductModal: React.FC<AddEditProductModalProps> = ({
  isOpen,
  onClose,
  productToEdit,
  onSaveProduct
}) => {
  // Wizard Step (1 to 5)
  const [currentStep, setCurrentStep] = useState<number>(1);
  const [presetToast, setPresetToast] = useState<string | null>(null);

  // STEP 1: Basic Information & Pricing
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<Gender>('boys');
  const [subcategory, setSubcategory] = useState<string>('tshirts');
  const [sku, setSku] = useState('');
  const [brand, setBrand] = useState('XAPIC Kids Tiruppur');
  const [tag, setTag] = useState('100% Organic');
  const [status, setStatus] = useState<ProductStatus>('active');
  const [price, setPrice] = useState<number>(899);
  const [originalPrice, setOriginalPrice] = useState<number>(1299);
  const [costPrice, setCostPrice] = useState<number>(380);
  const [image, setImage] = useState('');
  const [galleryImagesText, setGalleryImagesText] = useState('');
  const [selectedSizes, setSelectedSizes] = useState<string[]>(['2-3Y', '4-5Y', '6-7Y', '8-9Y']);
  const [sizeStock, setSizeStock] = useState<Record<string, number>>({
    '2-3Y': 25,
    '4-5Y': 35,
    '6-7Y': 20,
    '8-9Y': 15,
    '10-12Y': 10
  });
  const [colors, setColors] = useState<ProductColor[]>([
    { name: 'Classic Black', hex: '#18181B' },
    { name: 'Heather Grey', hex: '#94A3B8' }
  ]);
  const [newColorName, setNewColorName] = useState('');
  const [newColorHex, setNewColorHex] = useState('#0B4A56');

  // STEP 2: Garment Highlights & Description
  const [highlights, setHighlights] = useState<string[]>([...TIRUPPUR_PRESETS.highlights]);
  const [newHighlightInput, setNewHighlightInput] = useState('');
  const [description, setDescription] = useState('');
  const [longDescription, setLongDescription] = useState('');

  // STEP 3: In The Box & General Details
  const [salesPackage, setSalesPackage] = useState(TIRUPPUR_PRESETS.salesPackage);
  const [packOf, setPackOf] = useState('1');
  const [idealFor, setIdealFor] = useState('Boys / Unisex Kids');
  const [fit, setFit] = useState(TIRUPPUR_PRESETS.fit);
  const [fabric, setFabric] = useState(TIRUPPUR_PRESETS.fabric);
  const [neck, setNeck] = useState(TIRUPPUR_PRESETS.neck);
  const [sleeve, setSleeve] = useState(TIRUPPUR_PRESETS.sleeve);
  const [pattern, setPattern] = useState(TIRUPPUR_PRESETS.pattern);
  const [closure, setClosure] = useState(TIRUPPUR_PRESETS.closure);
  const [suitableFor, setSuitableFor] = useState(TIRUPPUR_PRESETS.suitableFor);
  const [reversible, setReversible] = useState('No');
  const [hooded, setHooded] = useState('No');

  // STEP 4: Fabric & Care Information
  const [gsm, setGsm] = useState<number>(220);
  const [fabricComposition, setFabricComposition] = useState(TIRUPPUR_PRESETS.fabricComposition);
  const [fabricWeight, setFabricWeight] = useState(TIRUPPUR_PRESETS.fabricWeight);
  const [preWashCondition, setPreWashCondition] = useState(TIRUPPUR_PRESETS.preWashCondition);
  const [fabricCare, setFabricCare] = useState(TIRUPPUR_PRESETS.fabricCare);

  // STEP 5: Manufacturing & Compliance
  const [countryOfOrigin, setCountryOfOrigin] = useState(TIRUPPUR_PRESETS.countryOfOrigin);
  const [manufacturer, setManufacturer] = useState(TIRUPPUR_PRESETS.manufacturer);
  const [packer, setPacker] = useState(TIRUPPUR_PRESETS.packer);
  const [netQuantity, setNetQuantity] = useState(TIRUPPUR_PRESETS.netQuantity);
  const [customerCare, setCustomerCare] = useState(TIRUPPUR_PRESETS.customerCare);

  // Helper to extract a spec item value from an existing product specs array
  const findSpecValue = (specs: ProductSpecSection[] | undefined, sectionTitle: string, itemLabel: string): string => {
    if (!specs) return '';
    const section = specs.find(s => s.title.toLowerCase() === sectionTitle.toLowerCase());
    if (!section) return '';
    const item = section.items.find(i => i.label.toLowerCase() === itemLabel.toLowerCase());
    return item ? item.value : '';
  };

  useEffect(() => {
    if (productToEdit) {
      setTitle(productToEdit.title || '');
      setCategory(productToEdit.category || 'boys');
      setSubcategory(productToEdit.subcategory || getProductSubcategory(productToEdit));
      setSku(productToEdit.sku || `XAP-${productToEdit.id}`);
      setBrand(productToEdit.brand || 'XAPIC Kids Tiruppur');
      setTag(productToEdit.tag || '100% Organic');
      setStatus(productToEdit.status || 'active');
      setPrice(productToEdit.price || 899);
      setOriginalPrice(productToEdit.originalPrice || Math.round((productToEdit.price || 899) * 1.35));
      setCostPrice(productToEdit.costPrice || 380);
      setImage(productToEdit.image || '');
      setGalleryImagesText(productToEdit.images ? productToEdit.images.slice(1).join('\n') : '');
      setSelectedSizes(productToEdit.sizes || ['2-3Y', '4-5Y', '6-7Y', '8-9Y']);
      setSizeStock(productToEdit.sizeStock || { '2-3Y': 25, '4-5Y': 35, '6-7Y': 20, '8-9Y': 15 });
      setColors(productToEdit.colors && productToEdit.colors.length > 0 ? productToEdit.colors : TIRUPPUR_PRESETS.colors);

      // Highlights & Story
      setHighlights(productToEdit.highlights && productToEdit.highlights.length > 0 
        ? productToEdit.highlights 
        : TIRUPPUR_PRESETS.highlights);
      setDescription(productToEdit.description || '');
      setLongDescription(productToEdit.longDescription || productToEdit.description || '');

      // In the Box & General
      const specs = productToEdit.specs;
      setSalesPackage(productToEdit.salesPackage || findSpecValue(specs, 'In The Box', 'Sales Package') || `1 N ${productToEdit.title}`);
      setPackOf(productToEdit.packOf || findSpecValue(specs, 'In The Box', 'Pack of') || '1');
      setIdealFor(productToEdit.idealFor || findSpecValue(specs, 'General Details', 'Ideal For') || `${productToEdit.category === 'boys' ? 'Boys' : 'Girls'} / Unisex Kids`);
      setFit(productToEdit.fit || findSpecValue(specs, 'General Details', 'Fit') || TIRUPPUR_PRESETS.fit);
      setFabric(productToEdit.fabric || findSpecValue(specs, 'General Details', 'Fabric') || TIRUPPUR_PRESETS.fabric);
      setNeck(productToEdit.neck || findSpecValue(specs, 'General Details', 'Neck') || TIRUPPUR_PRESETS.neck);
      setSleeve(productToEdit.sleeve || findSpecValue(specs, 'General Details', 'Sleeve') || TIRUPPUR_PRESETS.sleeve);
      setPattern(productToEdit.pattern || findSpecValue(specs, 'General Details', 'Pattern') || TIRUPPUR_PRESETS.pattern);
      setClosure(productToEdit.closure || findSpecValue(specs, 'General Details', 'Closure') || TIRUPPUR_PRESETS.closure);
      setSuitableFor(findSpecValue(specs, 'General Details', 'Suitable For') || TIRUPPUR_PRESETS.suitableFor);
      setReversible(findSpecValue(specs, 'General Details', 'Reversible') || 'No');
      setHooded(findSpecValue(specs, 'General Details', 'Hooded') || 'No');

      // Fabric & Care
      setGsm(productToEdit.gsm || 220);
      setFabricComposition(productToEdit.fabricComposition || findSpecValue(specs, 'Fabric & Care Information', 'Fabric Composition') || TIRUPPUR_PRESETS.fabricComposition);
      setFabricWeight(productToEdit.fabricWeight || findSpecValue(specs, 'Fabric & Care Information', 'Fabric Weight') || `${productToEdit.gsm || 220} GSM Heavyweight Durable Knit`);
      setPreWashCondition(productToEdit.preWashCondition || findSpecValue(specs, 'Fabric & Care Information', 'Pre-Wash Condition') || TIRUPPUR_PRESETS.preWashCondition);
      setFabricCare(productToEdit.fabricCare || findSpecValue(specs, 'Fabric & Care Information', 'Fabric Care') || TIRUPPUR_PRESETS.fabricCare);

      // Compliance
      setCountryOfOrigin(productToEdit.countryOfOrigin || findSpecValue(specs, 'Manufacturing & Compliance', 'Country of Origin') || TIRUPPUR_PRESETS.countryOfOrigin);
      setManufacturer(productToEdit.manufacturer || findSpecValue(specs, 'Manufacturing & Compliance', 'Manufacturer') || TIRUPPUR_PRESETS.manufacturer);
      setPacker(productToEdit.packer || findSpecValue(specs, 'Manufacturing & Compliance', 'Packer') || TIRUPPUR_PRESETS.packer);
      setNetQuantity(productToEdit.netQuantity || findSpecValue(specs, 'Manufacturing & Compliance', 'Net Quantity') || TIRUPPUR_PRESETS.netQuantity);
      setCustomerCare(productToEdit.customerCare || findSpecValue(specs, 'Manufacturing & Compliance', 'Customer Care') || TIRUPPUR_PRESETS.customerCare);
    } else {
      // New product initialized with clean defaults
      const rndSuffix = Math.floor(10 + Math.random() * 89);
      setTitle('');
      setCategory('boys');
      setSubcategory('tshirts');
      setSku(`XAP-B${rndSuffix}-ORG`);
      setBrand('XAPIC Kids Tiruppur');
      setTag('New Arrival');
      setPrice(899);
      setOriginalPrice(1299);
      setCostPrice(340);
      setImage('https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop');
      setGalleryImagesText('https://images.unsplash.com/photo-1556905055-8f358a7a47b2?q=80&w=800&auto=format&fit=crop\nhttps://images.unsplash.com/photo-1509967419530-da38b4704bc6?q=80&w=800&auto=format&fit=crop');
      setSelectedSizes(['2-3Y', '4-5Y', '6-7Y', '8-9Y']);
      setSizeStock({ '2-3Y': 25, '4-5Y': 35, '6-7Y': 20, '8-9Y': 15, '10-12Y': 10 });
      setColors(TIRUPPUR_PRESETS.colors);
      setHighlights([...TIRUPPUR_PRESETS.highlights]);
      setDescription('Precision tailored at Tiruppur mills with certified combed organic yarn and breathable bio-washed knit.');
      setLongDescription('Engineered directly at the knitwear capital of India, this garment combines long-staple combed cotton with zero-friction flatlock stitching. Pre-shrunk and bio-washed for lasting comfort.');

      setSalesPackage('1 N Organic Combed Cotton Garment');
      setPackOf('1');
      setIdealFor('Boys / Unisex Kids');
      setFit(TIRUPPUR_PRESETS.fit);
      setFabric(TIRUPPUR_PRESETS.fabric);
      setNeck(TIRUPPUR_PRESETS.neck);
      setSleeve(TIRUPPUR_PRESETS.sleeve);
      setPattern(TIRUPPUR_PRESETS.pattern);
      setClosure(TIRUPPUR_PRESETS.closure);
      setSuitableFor(TIRUPPUR_PRESETS.suitableFor);
      setReversible('No');
      setHooded('No');

      setGsm(220);
      setFabricComposition(TIRUPPUR_PRESETS.fabricComposition);
      setFabricWeight(TIRUPPUR_PRESETS.fabricWeight);
      setPreWashCondition(TIRUPPUR_PRESETS.preWashCondition);
      setFabricCare(TIRUPPUR_PRESETS.fabricCare);

      setCountryOfOrigin(TIRUPPUR_PRESETS.countryOfOrigin);
      setManufacturer(TIRUPPUR_PRESETS.manufacturer);
      setPacker(TIRUPPUR_PRESETS.packer);
      setNetQuantity(TIRUPPUR_PRESETS.netQuantity);
      setCustomerCare(TIRUPPUR_PRESETS.customerCare);
      setStatus('active');
    }
    setCurrentStep(1);
  }, [productToEdit, isOpen]);

  if (!isOpen) return null;

  // 1-Click Tiruppur Mill Presets handler
  const handleApplyTiruppurPresets = () => {
    setBrand(TIRUPPUR_PRESETS.brand);
    setFabric(TIRUPPUR_PRESETS.fabric);
    setGsm(TIRUPPUR_PRESETS.gsm);
    setSalesPackage(salesPackage || TIRUPPUR_PRESETS.salesPackage);
    setPackOf('1');
    setIdealFor(category === 'boys' ? 'Boys / Unisex Kids' : 'Girls / Unisex Kids');
    setFit(TIRUPPUR_PRESETS.fit);
    setNeck(TIRUPPUR_PRESETS.neck);
    setSleeve(TIRUPPUR_PRESETS.sleeve);
    setPattern(pattern || TIRUPPUR_PRESETS.pattern);
    setClosure(TIRUPPUR_PRESETS.closure);
    setSuitableFor(TIRUPPUR_PRESETS.suitableFor);
    setReversible('No');
    setHooded('No');

    setFabricComposition(TIRUPPUR_PRESETS.fabricComposition);
    setFabricWeight(TIRUPPUR_PRESETS.fabricWeight);
    setPreWashCondition(TIRUPPUR_PRESETS.preWashCondition);
    setFabricCare(TIRUPPUR_PRESETS.fabricCare);

    setCountryOfOrigin(TIRUPPUR_PRESETS.countryOfOrigin);
    setManufacturer(TIRUPPUR_PRESETS.manufacturer);
    setPacker(TIRUPPUR_PRESETS.packer);
    setNetQuantity(TIRUPPUR_PRESETS.netQuantity);
    setCustomerCare(TIRUPPUR_PRESETS.customerCare);

    setHighlights([...TIRUPPUR_PRESETS.highlights]);
    setColors(TIRUPPUR_PRESETS.colors);

    setPresetToast('⚡ Tiruppur Mill Standards applied to all specification sections!');
    setTimeout(() => setPresetToast(null), 3500);
  };

  const toggleSize = (s: string) => {
    if (selectedSizes.includes(s)) {
      setSelectedSizes(selectedSizes.filter(x => x !== s));
    } else {
      setSelectedSizes([...selectedSizes, s]);
      if (!sizeStock[s]) {
        setSizeStock(prev => ({ ...prev, [s]: 15 }));
      }
    }
  };

  const updateStockForSize = (s: string, val: number) => {
    setSizeStock(prev => ({ ...prev, [s]: Math.max(0, val) }));
  };

  const addColor = () => {
    if (!newColorName.trim()) return;
    setColors(prev => [...prev, { name: newColorName.trim(), hex: newColorHex }]);
    setNewColorName('');
  };

  const removeColor = (idx: number) => {
    setColors(prev => prev.filter((_, i) => i !== idx));
  };

  const addHighlight = () => {
    if (!newHighlightInput.trim()) return;
    setHighlights(prev => [...prev, newHighlightInput.trim()]);
    setNewHighlightInput('');
  };

  const removeHighlight = (idx: number) => {
    setHighlights(prev => prev.filter((_, i) => i !== idx));
  };

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!title.trim()) {
      setCurrentStep(1);
      return;
    }

    const totalStock = selectedSizes.reduce((acc, s) => acc + (sizeStock[s] || 0), 0);

    // Gallery images parsing
    const additionalImages = galleryImagesText
      .split('\n')
      .map(url => url.trim())
      .filter(url => url.length > 0);
    const finalImages = [image.trim() || 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop', ...additionalImages];

    // Build structured Specs Array for customer storefront
    const compiledSpecs: ProductSpecSection[] = [
      {
        title: 'In The Box',
        items: [
          { label: 'Sales Package', value: salesPackage || `1 N ${title}` },
          { label: 'Pack of', value: packOf || '1' }
        ]
      },
      {
        title: 'General Details',
        items: [
          { label: 'Brand', value: brand || 'XAPIC Kids Tiruppur' },
          { label: 'Style Code', value: sku || `XAP-${Date.now()}` },
          { label: 'Ideal For', value: idealFor || (category === 'boys' ? 'Boys / Unisex Kids' : 'Girls / Unisex Kids') },
          { label: 'Fit', value: fit || 'Regular / Comfort Fit' },
          { label: 'Fabric', value: fabric || '100% Combed Cotton' },
          { label: 'Neck', value: neck || 'Round Neck / Ribbed Collar' },
          { label: 'Sleeve', value: sleeve || 'Full Sleeve / Comfort Hem' },
          { label: 'Pattern', value: pattern || tag || 'Bestseller' },
          { label: 'Suitable For', value: suitableFor || 'Western Wear, Daily Casual, Festive' },
          { label: 'Reversible', value: reversible || 'No' },
          { label: 'Hooded', value: hooded || 'No' },
          { label: 'Closure', value: closure || 'Slip-on / Elastic' }
        ]
      },
      {
        title: 'Fabric & Care Information',
        items: [
          { label: 'Fabric Composition', value: fabricComposition || fabric || 'Pure Combed Long-Staple Cotton' },
          { label: 'Fabric Weight', value: fabricWeight || `${gsm} GSM Heavyweight Durable Knit` },
          { label: 'Pre-Wash Condition', value: preWashCondition || 'Enzyme Bio-Washed (Anti-Shrink Guarantee)' },
          { label: 'Fabric Care', value: fabricCare || 'Machine wash at 30°C, Wash inside out with mild detergent, Do not bleach, Warm iron on reverse' }
        ]
      },
      {
        title: 'Manufacturing & Compliance',
        items: [
          { label: 'Country of Origin', value: countryOfOrigin || 'India' },
          { label: 'Manufacturer', value: manufacturer || TIRUPPUR_PRESETS.manufacturer },
          { label: 'Packer', value: packer || TIRUPPUR_PRESETS.packer },
          { label: 'Net Quantity', value: netQuantity || '1 Piece' },
          { label: 'Customer Care', value: customerCare || TIRUPPUR_PRESETS.customerCare }
        ]
      }
    ];

    const updatedProduct: VendorProduct = {
      id: productToEdit ? productToEdit.id : `prod-${Date.now()}`,
      title: title.trim(),
      brand: brand.trim() || 'XAPIC Kids Tiruppur',
      category,
      genderLabel: category === 'boys' ? 'Boys' : 'Girls',
      subcategory: subcategory || getProductSubcategory({ title, tag, description, category }),
      price: Number(price) || 899,
      originalPrice: Number(originalPrice) || Math.round(Number(price) * 1.35),
      costPrice: Number(costPrice) || 350,
      sizes: selectedSizes,
      tag: tag.trim() || '100% Organic',
      rating: productToEdit?.rating || 4.8,
      reviewsCount: productToEdit?.reviewsCount || 18,
      image: image.trim() || 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop',
      images: finalImages,
      description: description.trim() || 'Precision tailored at Tiruppur mills with certified combed organic yarn.',
      longDescription: longDescription.trim() || description.trim(),
      highlights: highlights.length > 0 ? highlights : TIRUPPUR_PRESETS.highlights,
      colors: colors.length > 0 ? colors : TIRUPPUR_PRESETS.colors,
      specs: compiledSpecs,
      sku: sku.trim().toUpperCase(),
      fabric: fabric.trim() || '100% Combed Cotton',
      gsm: Number(gsm) || 220,
      stockTotal: totalStock,
      sizeStock,
      status,
      unitsSold: productToEdit?.unitsSold || 0,
      batchNumber: productToEdit?.batchNumber || `TP-BATCH-2026-${Math.floor(100 + Math.random() * 899)}`,
      createdAt: productToEdit?.createdAt || new Date().toISOString().split('T')[0],

      // Direct spec shortcuts
      salesPackage,
      packOf,
      idealFor,
      fit,
      neck,
      sleeve,
      pattern,
      closure,
      fabricComposition,
      fabricWeight,
      preWashCondition,
      fabricCare,
      countryOfOrigin,
      manufacturer,
      packer,
      netQuantity,
      customerCare
    };

    onSaveProduct(updatedProduct);
    onClose();
  };

  const stepsList = [
    { num: 1, title: 'Basics & Pricing', desc: 'Title, SKU, Price & Colors' },
    { num: 2, title: 'Garment Highlights', desc: 'Bullet points & story' },
    { num: 3, title: 'General Specs', desc: 'In the Box, Fit & Neck' },
    { num: 4, title: 'Fabric & Care', desc: 'GSM, Bio-wash & Washing' },
    { num: 5, title: 'Compliance & Review', desc: 'Manufacturer & Preview' },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#111111]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white border border-[#dcdcdc] rounded-none shadow-none flex flex-col max-h-[92vh] overflow-hidden text-[#111111] font-sans">
        
        {/* MODAL HEADER */}
        <div className="px-6 py-4.5 bg-[#f5f5f5] border-b border-[#dcdcdc] flex flex-wrap items-center justify-between gap-3 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-[#000e8a]/15 border border-[#000e8a] flex items-center justify-center text-[#000e8a] shadow-inner">
              <Factory className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-display font-bold text-[#111111] tracking-wide">
                  {productToEdit ? 'Edit Style Specifications' : 'Add New Tiruppur Style'}
                </h2>
                <span className="text-[10px] font-mono uppercase bg-[#f5f5f5] text-[#111111] px-2 py-0.5 rounded-full border border-[#dcdcdc]">
                  Direct Looms
                </span>
              </div>
              <p className="text-xs text-[#5e5e5e]">
                {productToEdit ? `Style Code: ${productToEdit.sku || productToEdit.id}` : 'Complete multi-spec product builder for XAPIC catalog'}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 1-CLICK TIRUPPUR MILL PRESETS BUTTON */}
            <button
              type="button"
              onClick={handleApplyTiruppurPresets}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-none text-xs font-bold bg-gradient-to-r from-amber-500 to-orange-500 text-[#111111] hover:brightness-110 shadow-none shadow-amber-500/20 transition-all cursor-pointer"
              title="Auto-fill standard Tiruppur mill specifications"
            >
              <Sparkles className="w-3.5 h-3.5 fill-[#000e8a]" />
              <span>⚡ Fill Tiruppur Mill Presets</span>
            </button>

            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-none bg-[#f5f5f5] hover:bg-[#ececec] text-[#5e5e5e] hover:text-[#111111] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* PRESET TOAST NOTIFICATION */}
        {presetToast && (
          <div className="px-6 py-2.5 bg-[#000e8a]/15 border-b border-[#000e8a] text-[#000e8a] text-xs font-medium flex items-center gap-2 animate-in slide-in-from-top-1 duration-200">
            <CheckCircle2 className="w-4 h-4 text-[#000e8a] shrink-0" />
            <span>{presetToast}</span>
          </div>
        )}

        {/* STEP PROGRESS INDICATOR */}
        <div className="px-6 py-3 bg-[#06272F] border-b border-[#dcdcdc] shrink-0 overflow-x-auto">
          <div className="flex items-center justify-between min-w-[560px] gap-2">
            {stepsList.map((step) => {
              const isActive = currentStep === step.num;
              const isPast = currentStep > step.num;
              return (
                <button
                  key={step.num}
                  type="button"
                  onClick={() => setCurrentStep(step.num)}
                  className={`flex items-center gap-2.5 px-3 py-1.5 rounded-none text-left transition-all cursor-pointer ${
                    isActive 
                      ? 'bg-[#000e8a]/15 border border-[#000e8a] text-[#000e8a]' 
                      : isPast 
                      ? 'text-[#111111] hover:bg-[#f5f5f5]' 
                      : 'text-[#8a8a8a] hover:text-[#5e5e5e] hover:bg-[#f5f5f5]'
                  }`}
                >
                  <div className={`w-6 h-6 rounded-none text-xs font-bold flex items-center justify-center shrink-0 ${
                    isActive
                      ? 'bg-[#111111] text-white'
                      : isPast
                      ? 'bg-[#111111] text-white'
                      : 'bg-[#f5f5f5] text-[#5e5e5e]'
                  }`}>
                    {isPast ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : step.num}
                  </div>
                  <div className="leading-tight">
                    <div className="text-xs font-bold whitespace-nowrap">{step.title}</div>
                    <div className="text-[10px] text-[#5e5e5e] hidden sm:block whitespace-nowrap">{step.desc}</div>
                  </div>
                </button>
              );
            })}
          </div>
        </div>

        {/* SCROLLABLE STEP CONTENT BODY */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* ================= STEP 1: BASICS & PRICING ================= */}
          {currentStep === 1 && (
            <div className="space-y-6 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                    <Tag className="w-4 h-4 text-[#000e8a]" />
                    <span>Basic Style Info & Commercial Pricing</span>
                  </h3>
                  <p className="text-xs text-[#5e5e5e]">Core identity, gender category, tags, pricing and inventory matrix.</p>
                </div>
                <span className="text-xs font-mono text-[#000e8a]">Step 1 of 5</span>
              </div>

              {/* Title & Brand */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-8">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Product Title *</label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Pure Organic Cotton Chino Shorts"
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-sm placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>

                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Brand Name</label>
                  <input
                    type="text"
                    value={brand}
                    onChange={(e) => setBrand(e.target.value)}
                    placeholder="XAPIC Kids Tiruppur"
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-sm placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>
              </div>

              {/* Category, SKU, Tag & Status */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-4">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Gender Collection *</label>
                  <div className="grid grid-cols-2 gap-2">
                    <button
                      type="button"
                      onClick={() => setCategory('boys')}
                      className={`py-2 px-3 rounded-none text-xs font-bold border transition-all cursor-pointer ${
                        category === 'boys'
                          ? 'bg-[#000e8a]/15 border-[#000e8a] text-[#000e8a]'
                          : 'bg-[#f5f5f5] border-[#dcdcdc] text-[#5e5e5e] hover:border-[#dcdcdc]'
                      }`}
                    >
                      Boys
                    </button>
                    <button
                      type="button"
                      onClick={() => setCategory('girls')}
                      className={`py-2 px-3 rounded-none text-xs font-bold border transition-all cursor-pointer ${
                        category === 'girls'
                          ? 'bg-[#000e8a]/10 border-[#000e8a] text-[#000e8a]'
                          : 'bg-[#f5f5f5] border-[#dcdcdc] text-[#5e5e5e] hover:border-[#dcdcdc]'
                      }`}
                    >
                      Girls
                    </button>
                  </div>
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Style SKU Code *</label>
                  <input
                    type="text"
                    required
                    value={sku}
                    onChange={(e) => setSku(e.target.value)}
                    placeholder="e.g. XAP-B2-2026"
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-sm font-mono placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Badge Tag</label>
                  <input
                    type="text"
                    value={tag}
                    onChange={(e) => setTag(e.target.value)}
                    placeholder="100% Organic"
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-sm placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>

                <div className="sm:col-span-3">
                  <label className="block text-xs font-semibold text-[#111111] mb-1 flex items-center justify-between">
                    <span>Storefront Status *</span>
                    {status === 'disabled' ? (
                      <span className="text-[10px] text-[#000e8a] font-bold">Hidden</span>
                    ) : (
                      <span className="text-[10px] text-[#111111] font-bold">Live</span>
                    )}
                  </label>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value as ProductStatus)}
                    className="w-full px-3 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-xs font-semibold focus:outline-hidden focus:border-[#000e8a] cursor-pointer"
                  >
                    <option value="active" className="bg-[#f5f5f5] text-[#111111]">
                      🟢 Active (Live in Store)
                    </option>
                    <option value="disabled" className="bg-[#f5f5f5] text-[#000e8a]">
                      ⏸️ Disabled (Hidden from Store)
                    </option>
                    <option value="draft" className="bg-[#f5f5f5] text-blue-400">
                      📝 Draft (Internal Review)
                    </option>
                  </select>
                </div>
              </div>

              {/* Garment Subcategory / Section Selection */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-2.5">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-semibold text-[#111111] flex items-center gap-2">
                    <Layers className="w-3.5 h-3.5 text-[#000e8a]" />
                    <span>Garment Section / Subcategory *</span>
                  </label>
                  <span className="text-[11px] text-[#5e5e5e]">
                    Active Section: <strong className="text-[#000e8a] capitalize">{subcategory}</strong>
                  </span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {SUBCATEGORIES_BY_GENDER[category]
                    .filter(sub => sub.id !== 'all')
                    .map(sub => {
                      const isSelected = subcategory === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setSubcategory(sub.id)}
                          className={`px-3 py-1.5 rounded-none text-xs font-semibold border transition-all cursor-pointer flex items-center gap-1.5 ${
                            isSelected
                              ? 'bg-[#000e8a]/15 border-[#000e8a] text-[#000e8a] shadow-none'
                              : 'bg-[#f0f1f3] border-[#dcdcdc] text-[#5e5e5e] hover:text-[#111111] hover:border-[#dcdcdc]'
                          }`}
                        >
                          <span className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-amber-400' : 'bg-[#dcdcdc]'}`} />
                          <span>{sub.label}</span>
                        </button>
                      );
                    })}
                </div>
              </div>

              {/* Pricing Cards */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#000e8a]">
                  Pricing & Margins (INR ₹)
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Direct Looms Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={100}
                      value={price}
                      onChange={(e) => setPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#dcdcdc] rounded-none text-[#000e8a] font-mono font-bold text-base focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Original MRP Price (₹) *</label>
                    <input
                      type="number"
                      required
                      min={100}
                      value={originalPrice}
                      onChange={(e) => setOriginalPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#dcdcdc] rounded-none text-[#111111] font-mono text-base focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Factory Cost Price (₹)</label>
                    <input
                      type="number"
                      min={0}
                      value={costPrice}
                      onChange={(e) => setCostPrice(Number(e.target.value))}
                      className="w-full px-3.5 py-2.5 bg-white border border-[#dcdcdc] rounded-none text-[#000e8a] font-mono text-base focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>
                </div>
                <div className="text-[11px] text-[#5e5e5e] flex items-center justify-between pt-1">
                  <span>Customer Discount: <strong className="text-[#111111]">{originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0}% OFF</strong></span>
                  <span>Gross Margin: <strong className="text-[#111111]">₹{Math.max(0, price - costPrice)} per piece</strong></span>
                </div>
              </div>

              {/* Primary Image & Multi-Image Gallery */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">Primary Cover Photo URL *</label>
                  <input
                    type="url"
                    required
                    value={image}
                    onChange={(e) => setImage(e.target.value)}
                    placeholder="https://images.unsplash.com/..."
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-xs font-mono placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                  {image && (
                    <div className="mt-2 w-20 h-24 rounded-none overflow-hidden border border-[#dcdcdc] bg-[#111111]/40">
                      <img src={image} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>

                <div className="sm:col-span-6">
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Additional Gallery Photos (One URL per line)
                  </label>
                  <textarea
                    rows={3}
                    value={galleryImagesText}
                    onChange={(e) => setGalleryImagesText(e.target.value)}
                    placeholder="https://images.unsplash.com/photo-2...&#10;https://images.unsplash.com/photo-3..."
                    className="w-full px-3.5 py-2 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-xs font-mono placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>
              </div>

              {/* Color Swatches */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#000e8a] flex items-center gap-1.5">
                    <Palette className="w-4 h-4" />
                    <span>Color Variations ({colors.length})</span>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {colors.map((c, i) => (
                    <div 
                      key={i} 
                      className="flex items-center gap-2 px-3 py-1.5 rounded-none bg-white border border-[#dcdcdc] text-xs text-[#111111]"
                    >
                      <span className="w-3.5 h-3.5 rounded-full border border-[#dcdcdc] shadow-none" style={{ backgroundColor: c.hex }} />
                      <span>{c.name}</span>
                      <button 
                        type="button" 
                        onClick={() => removeColor(i)} 
                        className="text-[#8a8a8a] hover:text-[#000e8a] cursor-pointer"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex items-center gap-2 pt-2 border-t border-[#dcdcdc]">
                  <input
                    type="color"
                    value={newColorHex}
                    onChange={(e) => setNewColorHex(e.target.value)}
                    className="w-9 h-9 rounded-none bg-transparent border border-[#dcdcdc] cursor-pointer p-0.5"
                  />
                  <input
                    type="text"
                    value={newColorName}
                    onChange={(e) => setNewColorName(e.target.value)}
                    placeholder="Color Name (e.g. Sage Green)"
                    className="px-3 py-1.5 bg-white border border-[#dcdcdc] rounded-none text-xs text-[#111111] placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a] flex-1"
                  />
                  <button
                    type="button"
                    onClick={addColor}
                    className="px-3 py-1.5 bg-[#f5f5f5] hover:bg-[#ececec] text-[#111111] rounded-none text-xs font-bold flex items-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Color</span>
                  </button>
                </div>
              </div>

              {/* Sizes and Stock Matrix */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#000e8a]">
                    Sizes & Factory Stock Matrix
                  </span>
                  <span className="text-xs text-[#5e5e5e]">
                    Total Units: <strong className="text-[#111111] font-mono">{selectedSizes.reduce((sum, s) => sum + (sizeStock[s] || 0), 0)}</strong>
                  </span>
                </div>

                <div className="flex flex-wrap gap-2">
                  {standardSizes.map((s) => {
                    const isSelected = selectedSizes.includes(s);
                    return (
                      <button
                        key={s}
                        type="button"
                        onClick={() => toggleSize(s)}
                        className={`px-3 py-1.5 rounded-none text-xs font-bold border transition-all cursor-pointer ${
                          isSelected
                            ? 'bg-[#000e8a] border-[#000e8a] text-white shadow-none'
                            : 'bg-white border-[#dcdcdc] text-[#5e5e5e] hover:text-[#111111]'
                        }`}
                      >
                        {s}
                      </button>
                    );
                  })}
                </div>

                {selectedSizes.length > 0 && (
                  <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-5 gap-3 pt-2">
                    {selectedSizes.map((s) => (
                      <div key={s} className="bg-white p-2.5 rounded-none border border-[#dcdcdc]">
                        <div className="text-xs font-bold text-[#000e8a] mb-1">{s} Units</div>
                        <input
                          type="number"
                          min={0}
                          value={sizeStock[s] || 0}
                          onChange={(e) => updateStockForSize(s, Number(e.target.value))}
                          className="w-full px-2 py-1 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] font-mono text-xs focus:outline-hidden focus:border-[#000e8a]"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ================= STEP 2: GARMENT HIGHLIGHTS & STORY ================= */}
          {currentStep === 2 && (
            <div className="space-y-6 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-[#000e8a]" />
                    <span>Garment Highlights & Story Narrative</span>
                  </h3>
                  <p className="text-xs text-[#5e5e5e]">
                    Configures the key bullet points shown directly above the product description in the customer app.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#000e8a]">Step 2 of 5</span>
              </div>

              {/* Highlights List */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#000e8a]">
                    Bullet Highlights ({highlights.length})
                  </span>
                  <button
                    type="button"
                    onClick={() => setHighlights([...TIRUPPUR_PRESETS.highlights])}
                    className="text-[11px] text-[#000e8a] hover:underline cursor-pointer"
                  >
                    Reset to Tiruppur Standards
                  </button>
                </div>

                <div className="space-y-2">
                  {highlights.map((h, idx) => (
                    <div key={idx} className="flex items-center gap-2 p-2.5 bg-white rounded-none border border-[#dcdcdc]">
                      <span className="w-2 h-2 rounded-full bg-amber-400 shrink-0" />
                      <input
                        type="text"
                        value={h}
                        onChange={(e) => {
                          const val = e.target.value;
                          setHighlights(prev => prev.map((item, i) => i === idx ? val : item));
                        }}
                        className="flex-1 bg-transparent text-xs text-[#111111] focus:outline-hidden font-medium"
                      />
                      <button
                        type="button"
                        onClick={() => removeHighlight(idx)}
                        className="text-[#8a8a8a] hover:text-[#000e8a] cursor-pointer p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                {/* Add new highlight */}
                <div className="flex items-center gap-2 pt-2 border-t border-[#dcdcdc]">
                  <input
                    type="text"
                    value={newHighlightInput}
                    onChange={(e) => setNewHighlightInput(e.target.value)}
                    placeholder="e.g. Hypoallergenic: Tested zero-itch seams and printed heat-seal wash tags"
                    className="flex-1 px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-xs text-[#111111] placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') {
                        e.preventDefault();
                        addHighlight();
                      }
                    }}
                  />
                  <button
                    type="button"
                    onClick={addHighlight}
                    className="px-3.5 py-2 bg-[#000e8a]/15 hover:bg-[#000e8a]/15 text-[#000e8a] border border-[#000e8a] rounded-none text-xs font-bold flex items-center gap-1 cursor-pointer shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Highlight</span>
                  </button>
                </div>
              </div>

              {/* Short & Long Description */}
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Short Description (Storefront cards & preview)
                  </label>
                  <input
                    type="text"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="e.g. Precision tailored at Tiruppur mills with certified combed organic yarn."
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-xs placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#111111] mb-1">
                    Detailed Product Story (Long Description for Product Modal)
                  </label>
                  <textarea
                    rows={4}
                    value={longDescription}
                    onChange={(e) => setLongDescription(e.target.value)}
                    placeholder="Full product story detailing yarn origins, softness testing, and Tiruppur craft..."
                    className="w-full px-3.5 py-2.5 bg-[#f5f5f5] border border-[#dcdcdc] rounded-none text-[#111111] text-xs leading-relaxed placeholder:text-[#8a8a8a] focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 3: IN THE BOX & GENERAL DETAILS ================= */}
          {currentStep === 3 && (
            <div className="space-y-6 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                    <Package className="w-4 h-4 text-[#000e8a]" />
                    <span>In The Box & General Specifications</span>
                  </h3>
                  <p className="text-xs text-[#5e5e5e]">
                    Matches the exact specifications displayed under the General Details table in the product page.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#000e8a]">Step 3 of 5</span>
              </div>

              {/* In The Box Box */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-3">
                <div className="text-xs font-bold uppercase tracking-wider text-[#000e8a]">
                  In The Box Specifications
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Sales Package</label>
                    <input
                      type="text"
                      value={salesPackage}
                      onChange={(e) => setSalesPackage(e.target.value)}
                      placeholder="e.g. 1 N Organic Cotton Chino Shorts"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Pack of</label>
                    <input
                      type="text"
                      value={packOf}
                      onChange={(e) => setPackOf(e.target.value)}
                      placeholder="e.g. 1"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>
                </div>
              </div>

              {/* General Details Box */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#000e8a]">
                  General Product Details
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Ideal For</label>
                    <input
                      type="text"
                      value={idealFor}
                      onChange={(e) => setIdealFor(e.target.value)}
                      placeholder="Boys / Unisex Kids"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Fit Type</label>
                    <input
                      type="text"
                      value={fit}
                      onChange={(e) => setFit(e.target.value)}
                      placeholder="Regular / Comfort Fit"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Fabric Category</label>
                    <input
                      type="text"
                      value={fabric}
                      onChange={(e) => setFabric(e.target.value)}
                      placeholder="100% Combed Cotton"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Neck / Collar</label>
                    <input
                      type="text"
                      value={neck}
                      onChange={(e) => setNeck(e.target.value)}
                      placeholder="Round Neck / Ribbed Collar"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Sleeve Type</label>
                    <input
                      type="text"
                      value={sleeve}
                      onChange={(e) => setSleeve(e.target.value)}
                      placeholder="Full Sleeve / Comfort Hem"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Closure</label>
                    <input
                      type="text"
                      value={closure}
                      onChange={(e) => setClosure(e.target.value)}
                      placeholder="Slip-on / Elastic"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Pattern</label>
                    <input
                      type="text"
                      value={pattern}
                      onChange={(e) => setPattern(e.target.value)}
                      placeholder="Bestseller / Solid"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Suitable For</label>
                    <input
                      type="text"
                      value={suitableFor}
                      onChange={(e) => setSuitableFor(e.target.value)}
                      placeholder="Western Wear, Daily Casual, Festive"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div>
                      <label className="block text-xs text-[#5e5e5e] mb-1">Reversible</label>
                      <select
                        value={reversible}
                        onChange={(e) => setReversible(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs text-[#5e5e5e] mb-1">Hooded</label>
                      <select
                        value={hooded}
                        onChange={(e) => setHooded(e.target.value)}
                        className="w-full px-2.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                      >
                        <option value="No">No</option>
                        <option value="Yes">Yes</option>
                      </select>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 4: FABRIC & CARE ================= */}
          {currentStep === 4 && (
            <div className="space-y-6 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                    <Layers className="w-4 h-4 text-[#000e8a]" />
                    <span>Fabric & Care Information</span>
                  </h3>
                  <p className="text-xs text-[#5e5e5e]">
                    Knitwear GSM, yarn purity, anti-shrink pre-wash treatment, and laundering guidelines.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#000e8a]">Step 4 of 5</span>
              </div>

              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                  <div className="sm:col-span-8">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Fabric Composition</label>
                    <input
                      type="text"
                      value={fabricComposition}
                      onChange={(e) => setFabricComposition(e.target.value)}
                      placeholder="Pure Combed Long-Staple Cotton"
                      className="w-full px-3.5 py-2.5 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div className="sm:col-span-4">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Fabric Weight / GSM</label>
                    <div className="flex items-center gap-2">
                      <input
                        type="number"
                        min={120}
                        max={450}
                        value={gsm}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setGsm(val);
                          setFabricWeight(`${val} GSM Heavyweight Durable Knit`);
                        }}
                        className="w-24 px-3 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] font-mono text-xs focus:outline-hidden focus:border-[#000e8a]"
                      />
                      <input
                        type="text"
                        value={fabricWeight}
                        onChange={(e) => setFabricWeight(e.target.value)}
                        placeholder="220 GSM Heavyweight Durable Knit"
                        className="flex-1 px-3 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#5e5e5e] mb-1">Pre-Wash Condition & Treatment</label>
                  <input
                    type="text"
                    value={preWashCondition}
                    onChange={(e) => setPreWashCondition(e.target.value)}
                    placeholder="Enzyme Bio-Washed (Anti-Shrink Guarantee)"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#5e5e5e] mb-1">Fabric Care Instructions</label>
                  <textarea
                    rows={3}
                    value={fabricCare}
                    onChange={(e) => setFabricCare(e.target.value)}
                    placeholder="Machine wash at 30°C, Wash inside out with mild detergent, Do not bleach, Warm iron on reverse"
                    className="w-full px-3.5 py-2.5 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs leading-relaxed focus:outline-hidden focus:border-[#000e8a]"
                  />
                </div>
              </div>
            </div>
          )}

          {/* ================= STEP 5: MANUFACTURING COMPLIANCE & REVIEW ================= */}
          {currentStep === 5 && (
            <div className="space-y-6 animate-in fade-in-50 duration-150">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-base font-bold text-[#111111] flex items-center gap-2">
                    <ShieldCheck className="w-4 h-4 text-[#111111]" />
                    <span>Manufacturing, Compliance & Live Preview</span>
                  </h3>
                  <p className="text-xs text-[#5e5e5e]">
                    Mandatory Indian Legal Metrology compliance details and live customer card verification.
                  </p>
                </div>
                <span className="text-xs font-mono text-[#000e8a]">Step 5 of 5</span>
              </div>

              {/* Compliance Details */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-4">
                <div className="text-xs font-bold uppercase tracking-wider text-[#000e8a]">
                  Legal Metrology & Origin Compliance
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Country of Origin</label>
                    <input
                      type="text"
                      value={countryOfOrigin}
                      onChange={(e) => setCountryOfOrigin(e.target.value)}
                      placeholder="India"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-[#5e5e5e] mb-1">Net Quantity</label>
                    <input
                      type="text"
                      value={netQuantity}
                      onChange={(e) => setNetQuantity(e.target.value)}
                      placeholder="1 Piece"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Manufacturer Name & Full Address</label>
                    <textarea
                      rows={2}
                      value={manufacturer}
                      onChange={(e) => setManufacturer(e.target.value)}
                      placeholder="XAPIC Apparels Private Limited, Unit #4, Avinashi Road, Tiruppur, Tamil Nadu - 641603"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Packer & Logistics Facility</label>
                    <input
                      type="text"
                      value={packer}
                      onChange={(e) => setPacker(e.target.value)}
                      placeholder="XAPIC Logistics Center, Tiruppur SME Cluster Hub #XP-882"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#5e5e5e] mb-1">Customer Care Contact</label>
                    <input
                      type="text"
                      value={customerCare}
                      onChange={(e) => setCustomerCare(e.target.value)}
                      placeholder="support@xapickids.com | +91 98421 88200"
                      className="w-full px-3.5 py-2 bg-white border border-[#dcdcdc] rounded-none text-[#111111] text-xs focus:outline-hidden focus:border-[#000e8a]"
                    />
                  </div>
                </div>
              </div>

              {/* LIVE SUMMARY CARD PREVIEW */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#000e8a] space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wider text-[#000e8a] flex items-center gap-1.5">
                    <Crown className="w-4 h-4 text-[#000e8a]" />
                    <span>Live Verification Preview</span>
                  </span>
                  <span className="text-[10px] text-[#111111] font-bold bg-[#f5f5f5] px-2 py-0.5 rounded-full">
                    Ready to Publish
                  </span>
                </div>

                <div className="flex items-start gap-4 p-3 bg-white rounded-none border border-[#dcdcdc]">
                  <div className="w-20 h-24 rounded-none overflow-hidden bg-[#111111]/40 shrink-0 border border-[#dcdcdc]">
                    <img 
                      src={image || 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop'} 
                      alt="Thumbnail" 
                      className="w-full h-full object-cover" 
                    />
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-bold text-[#000e8a] tracking-wider">{brand}</span>
                      <span className="text-[#8a8a8a]">&bull;</span>
                      <span className="text-[10px] text-[#111111] font-bold">{tag}</span>
                    </div>
                    <div className="text-sm font-bold text-[#111111] leading-tight">{title || 'Untitled Style'}</div>
                    <div className="flex items-baseline gap-2 pt-1 font-mono">
                      <span className="text-base font-bold text-[#000e8a]">₹{price}</span>
                      <span className="text-xs text-[#8a8a8a] line-through">₹{originalPrice}</span>
                      <span className="text-xs text-[#000e8a] font-bold">
                        ({originalPrice > price ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0}% Off)
                      </span>
                    </div>
                    <div className="text-[11px] text-[#5e5e5e] pt-0.5">
                      Sizes: {selectedSizes.join(', ')} &bull; {colors.length} Colors &bull; Fabric: {fabricComposition || fabric}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* MODAL FOOTER CONTROLS */}
        <div className="px-6 py-4 bg-[#f5f5f5] border-t border-[#dcdcdc] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-none text-xs font-bold text-[#5e5e5e] hover:text-[#111111] hover:bg-[#f5f5f5] transition-colors cursor-pointer"
          >
            Cancel
          </button>

          <div className="flex items-center gap-2">
            {currentStep > 1 && (
              <button
                type="button"
                onClick={() => setCurrentStep(prev => prev - 1)}
                className="inline-flex items-center gap-1 px-4 py-2 rounded-none text-xs font-bold bg-[#f5f5f5] hover:bg-[#ececec] text-[#111111] transition-all cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                <span>Previous</span>
              </button>
            )}

            {currentStep < 5 ? (
              <button
                type="button"
                onClick={() => {
                  if (currentStep === 1 && !title.trim()) {
                    alert('Please enter a product title before continuing');
                    return;
                  }
                  setCurrentStep(prev => prev + 1);
                }}
                className="inline-flex items-center gap-1 px-5 py-2 rounded-none text-xs font-bold bg-[#111111] hover:bg-[#000e8a] text-white shadow-none  transition-all cursor-pointer"
              >
                <span>Next Step</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            ) : null}

            {/* Direct Save & Publish Style Button */}
            <button
              type="button"
              onClick={() => handleSubmit()}
              className="inline-flex items-center gap-1.5 px-5 py-2 rounded-none text-xs font-bold bg-[#000e8a] hover:brightness-110 text-white shadow-none  transition-all cursor-pointer"
            >
              <Check className="w-4 h-4 stroke-[3]" />
              <span>{productToEdit ? 'Save Changes' : 'Publish Product'}</span>
            </button>
          </div>
        </div>

      </div>
    </div>
  );
};
