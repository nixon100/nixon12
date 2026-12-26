import React, { useState, useRef } from 'react';
import { 
  X, 
  FolderUp, 
  Upload, 
  Sparkles, 
  Check, 
  AlertCircle, 
  Layers, 
  Package, 
  FileArchive, 
  Image as ImageIcon,
  ArrowRight,
  Database,
  Trash2,
  Tag,
  Factory
} from 'lucide-react';
import { VendorProduct, Gender, ProductSpecSection } from '../../types';
import { getProductSubcategory } from '../../data/categories';
import { bulkUpsertProducts } from '../../services/api';

interface FolderUploadModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (newProducts: VendorProduct[]) => void;
}

interface DetectedFolderProduct {
  folderName: string;
  files: { name: string; url: string }[];
  title: string;
  category: Gender;
  subcategory: string;
  price: number;
  costPrice: number;
  originalPrice: number;
  sku: string;
  fabric: string;
  gsm: number;
  description: string;
}

export const FolderUploadModal: React.FC<FolderUploadModalProps> = ({
  isOpen,
  onClose,
  onImportComplete
}) => {
  const [detectedProducts, setDetectedProducts] = useState<DetectedFolderProduct[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [isSyncing, setIsSyncing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const folderInputRef = useRef<HTMLInputElement>(null);
  const filesInputRef = useRef<HTMLInputElement>(null);

  if (!isOpen) return null;

  // Smart naming generator based on folder name
  const generateStyleDetails = (rawName: string, index: number): {
    title: string;
    category: Gender;
    subcategory: string;
    price: number;
    costPrice: number;
    originalPrice: number;
    fabric: string;
    gsm: number;
    description: string;
  } => {
    const clean = rawName
      .replace(/[-_]+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const lower = clean.toLowerCase();
    const isGirl = lower.includes('girl') || lower.includes('frock') || lower.includes('dress') || lower.includes('skirt') || lower.includes('anarkali') || lower.includes('bracer');
    const category: Gender = isGirl ? 'girls' : 'boys';

    let subcategory = getProductSubcategory({
      title: clean,
      category,
      tag: 'New Mill Edition'
    });

    // Generate readable Title
    let formattedTitle = clean
      .split(' ')
      .map(w => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
      .join(' ');

    if (!formattedTitle || formattedTitle.length < 5) {
      formattedTitle = category === 'boys' 
        ? `Tiruppur Boys Combed Cotton Style #${index + 1}`
        : `Tiruppur Girls Organic Cotton Style #${index + 1}`;
    }

    // Default pricing & fabric specs based on subcategory
    let price = 899;
    let costPrice = 340;
    let gsm = 220;
    let fabric = '100% Pure Combed Organic Cotton';

    if (subcategory === 'hoodies') {
      price = 1099;
      costPrice = 420;
      gsm = 260;
      fabric = '260 GSM Combed Cotton Fleece with Peach Finish';
    } else if (subcategory === 'dresses') {
      price = 1199;
      costPrice = 450;
      gsm = 190;
      fabric = 'Fine Cotton Lawn with Breathable Mulmul Lining';
    } else if (subcategory === 'trousers') {
      price = 849;
      costPrice = 330;
      gsm = 230;
      fabric = 'Pure Combed Cotton Chino Twill (Zero Synthetic Fillers)';
    } else if (subcategory === 'shorts') {
      price = 699;
      costPrice = 280;
      gsm = 210;
      fabric = 'Bio-Washed Combed Cotton Summer Knit';
    } else if (subcategory === 'sportswear') {
      price = 749;
      costPrice = 290;
      gsm = 230;
      fabric = '92% Organic Combed Cotton, 8% Spandex Active Knit';
    } else if (subcategory === 'ethnic') {
      price = 1299;
      costPrice = 490;
      gsm = 200;
      fabric = 'Natural Slub Cotton with Premium Lining';
    }

    const description = `Tailored in Tiruppur knitwear mills using certified long-staple combed cotton yarn. Enzyme bio-washed for lasting softness and pre-shrunk for guaranteed zero-distortion laundering.`;

    return {
      title: formattedTitle,
      category,
      subcategory,
      price,
      costPrice,
      originalPrice: Math.round(price * 1.35),
      fabric,
      gsm,
      description
    };
  };

  // Handle Folder selection via WebkitDirectory
  const handleFolderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    setIsProcessing(true);
    setStatusMessage('Reading image folders and organizing 5-photo product galleries...');

    const folderMap: Record<string, { name: string; url: string }[]> = {};

    Array.from(files).forEach((file) => {
      // Check if image
      if (!file.type.startsWith('image/')) return;

      const path = (file as any).webkitRelativePath || file.name;
      const parts = path.split('/');
      
      // Determine folder name (e.g. root/product-folder/photo.jpg -> product-folder)
      let folderName = 'product-1';
      if (parts.length > 1) {
        folderName = parts.length > 2 ? parts[parts.length - 2] : parts[0];
      }

      const blobUrl = URL.createObjectURL(file);
      if (!folderMap[folderName]) {
        folderMap[folderName] = [];
      }
      folderMap[folderName].push({ name: file.name, url: blobUrl });
    });

    // Convert folderMap into detected products
    const detected: DetectedFolderProduct[] = Object.entries(folderMap).map(([folderName, imgFiles], idx) => {
      const details = generateStyleDetails(folderName, idx);
      const sku = `XAP-${details.category === 'boys' ? 'B' : 'G'}${100 + idx}-${details.subcategory.slice(0, 3).toUpperCase()}`;

      return {
        folderName,
        files: imgFiles.slice(0, 5), // take up to 5 photos per product
        sku,
        ...details
      };
    });

    setDetectedProducts(detected);
    setIsProcessing(false);
    setStatusMessage(null);
  };

  // Convert detected folder products into standard VendorProducts and push to MongoDB
  const handleCommitToDatabase = async () => {
    if (detectedProducts.length === 0) return;

    setIsSyncing(true);
    setStatusMessage('Compiling Tiruppur specifications and syncing to MongoDB Atlas...');

    try {
      const compiledProducts: VendorProduct[] = detectedProducts.map((p, idx) => {
        const imageUrls = p.files.map(f => f.url);
        const heroImage = imageUrls[0] || 'https://images.unsplash.com/photo-1503944583220-79d8926ad5e2?q=80&w=700&auto=format&fit=crop';
        const finalImages = imageUrls.length > 0 ? imageUrls : [heroImage];

        const standardSizes = ['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'];
        const sizeStock = {
          '2-3Y': 20,
          '4-5Y': 30,
          '6-7Y': 25,
          '8-9Y': 15,
          '10-12Y': 10
        };

        const compiledSpecs: ProductSpecSection[] = [
          {
            title: 'In The Box',
            items: [
              { label: 'Sales Package', value: `1 N ${p.title}` },
              { label: 'Pack of', value: '1' }
            ]
          },
          {
            title: 'General Details',
            items: [
              { label: 'Brand', value: 'XAPIC Kids Tiruppur' },
              { label: 'Style Code', value: p.sku },
              { label: 'Ideal For', value: p.category === 'boys' ? 'Boys / Unisex Kids' : 'Girls / Unisex Kids' },
              { label: 'Fit', value: 'Regular / Comfort Fit' },
              { label: 'Fabric', value: p.fabric },
              { label: 'Neck', value: 'Round Neck / Ribbed Hem' },
              { label: 'Sleeve', value: 'Comfort Tailored Hem' },
              { label: 'Pattern', value: 'Minimalist Clean Dye' },
              { label: 'Closure', value: 'Slip-on / Elastic' }
            ]
          },
          {
            title: 'Fabric & Care Information',
            items: [
              { label: 'Fabric Composition', value: '100% Pure Combed Long-Staple Cotton' },
              { label: 'Fabric Weight', value: `${p.gsm} GSM Heavyweight Durable Knit` },
              { label: 'Pre-Wash Condition', value: 'Enzyme Bio-Washed (Anti-Shrink Guarantee)' },
              { label: 'Fabric Care', value: 'Machine wash cold at 30°C, wash inside out' }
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

        return {
          id: `folder-prod-${Date.now()}-${idx}`,
          title: p.title,
          brand: 'XAPIC Kids Tiruppur',
          category: p.category,
          genderLabel: p.category === 'boys' ? 'Boys' : 'Girls',
          subcategory: p.subcategory,
          sku: p.sku,
          price: p.price,
          originalPrice: p.originalPrice,
          costPrice: p.costPrice,
          sizes: standardSizes,
          sizeStock,
          stockTotal: 100,
          status: 'active',
          unitsSold: 0,
          batchNumber: `TP-BATCH-2026-${Math.floor(100 + Math.random() * 899)}`,
          createdAt: new Date().toISOString().split('T')[0],
          rating: 4.8,
          reviewsCount: 16,
          image: heroImage,
          images: finalImages,
          description: p.description,
          longDescription: `${p.description} Precision tailored at Tiruppur looms with high-density combed yarn. Bio-washed for anti-shrink longevity.`,
          fabric: p.fabric,
          gsm: p.gsm,
          tag: '100% Organic',
          specs: compiledSpecs,
          colors: [
            { name: 'Tiruppur Teal', hex: '#0B4A56' },
            { name: 'Warm Amber', hex: '#F59E0B' },
            { name: 'Classic Black', hex: '#18181B' }
          ],
          highlights: [
            `Fabric: ${p.fabric} (Skin-safe & Bio-washed)`,
            'Sleeve & Fit: Regular Comfort Fit tailored specifically for Indian climate',
            'Reinforced Construction: Double-stitched seams and anti-chafing heat-sealed wash tags',
            'Hypoallergenic: Tested zero synthetic fillers and soft hand-feel',
            'Care: Machine wash cold with like colors, gentle tumble dry'
          ]
        };
      });

      // Persist to MongoDB
      await bulkUpsertProducts(compiledProducts);

      onImportComplete(compiledProducts);
      setIsSyncing(false);
      onClose();
    } catch (err: any) {
      console.error('Failed to commit folder products:', err);
      setStatusMessage(`Error syncing: ${err?.message || 'Database sync issue'}`);
      setIsSyncing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#111111]/85 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="relative w-full max-w-4xl bg-white border border-[#dcdcdc] rounded-none shadow-none flex flex-col max-h-[92vh] overflow-hidden text-[#111111] font-sans">
        
        {/* ================= MODAL HEADER ================= */}
        <div className="px-6 py-4.5 bg-[#f5f5f5] border-b border-[#dcdcdc] flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-none bg-[#000e8a]/15 border border-[#000e8a] flex items-center justify-center text-[#000e8a]">
              <FolderUp className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-lg font-display font-bold text-[#111111]">
                Folder-Based Product Creator (5 Photos Per Product)
              </h2>
              <p className="text-xs text-[#5e5e5e]">
                Upload folders of your garments — we auto-match 5 photos, premium descriptions, prices, GSM & specs!
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 text-[#5e5e5e] hover:text-[#111111] rounded-none hover:bg-[#f5f5f5] transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* ================= INSTRUCTIONS STRIP ================= */}
        <div className="px-6 py-3 bg-[#041B21] border-b border-[#dcdcdc] flex flex-wrap items-center justify-between gap-3 text-xs text-[#5e5e5e]">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#000e8a] shrink-0" />
            <span>
              <strong>Tip:</strong> You can select an entire directory or drop product folders directly.
            </span>
          </div>
          <div className="flex items-center gap-2 font-mono text-[11px] text-[#000e8a]">
            <span>Folder Structure: <code>/product-name/1.jpg ... 5.jpg</code></span>
          </div>
        </div>

        {/* ================= SCROLLABLE CONTENT BODY ================= */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* UPLOAD SELECTION BOX */}
          {detectedProducts.length === 0 && (
            <div className="space-y-4">
              <div 
                onClick={() => folderInputRef.current?.click()}
                className="border-2 border-dashed border-[#dcdcdc] hover:border-[#000e8a] bg-[#f5f5f5] hover:bg-[#f5f5f5] rounded-none p-8 sm:p-12 text-center transition-all cursor-pointer group space-y-4"
              >
                <input
                  type="file"
                  ref={folderInputRef}
                  {...({ webkitdirectory: 'true', directory: 'true' } as React.InputHTMLAttributes<HTMLInputElement>)}
                  multiple
                  onChange={handleFolderChange}
                  className="hidden"
                />

                <div className="w-16 h-16 rounded-none bg-[#000e8a]/15 group-hover:bg-[#000e8a]/15 border border-[#000e8a] text-[#000e8a] flex items-center justify-center mx-auto transition-transform group-hover:scale-110">
                  <FolderUp className="w-8 h-8" />
                </div>

                <div>
                  <h3 className="text-base font-bold text-[#111111] group-hover:text-[#000e8a] transition-colors">
                    Click to Select Product Folders from Your Device
                  </h3>
                  <p className="text-xs text-[#5e5e5e] mt-1 max-w-md mx-auto">
                    Select the main folder containing your product sub-folders (with 5 photos each). The system will automatically detect the subfolders, link the 5 photos, and generate full details.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 px-4 py-2 bg-[#f5f5f5] group-hover:bg-amber-400 group-hover:text-[#111111] rounded-none text-xs font-bold transition-all">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose Folder</span>
                </div>
              </div>

              {/* Alternative Options Card */}
              <div className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-2.5">
                <div className="text-xs font-bold text-[#000e8a] uppercase tracking-wider flex items-center gap-1.5">
                  <FileArchive className="w-4 h-4" />
                  <span>Want to upload via ZIP file in AI Studio Chat instead?</span>
                </div>
                <p className="text-xs text-[#5e5e5e] leading-relaxed">
                  You can also zip your product folders into a single file (e.g. <code>products.zip</code>) and drag-and-drop it directly into this AI Studio chat! We have <code>unzip</code> ready and will unpack it directly into <code>public/products/</code> with automatic catalog registration.
                </p>
              </div>
            </div>
          )}

          {/* STATUS NOTIFICATION */}
          {statusMessage && (
            <div className="p-4 bg-cyan-950/70 border border-cyan-400/40 rounded-none text-cyan-200 text-xs flex items-center gap-2">
              <Database className="w-4 h-4 text-[#000e8a] shrink-0 " />
              <span>{statusMessage}</span>
            </div>
          )}

          {/* DETECTED PRODUCTS PREVIEW GRID */}
          {detectedProducts.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="text-sm font-bold text-[#111111] flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#111111]" />
                    <span>Detected {detectedProducts.length} Product Folders</span>
                  </h3>
                  <p className="text-xs text-[#5e5e5e]">
                    Review generated titles, 5-photo galleries, category detection, and prices before saving.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => setDetectedProducts([])}
                  className="text-xs text-[#5e5e5e] hover:text-[#111111] underline cursor-pointer"
                >
                  Choose Different Folder
                </button>
              </div>

              <div className="space-y-3">
                {detectedProducts.map((prod, idx) => (
                  <div 
                    key={idx}
                    className="p-4 bg-[#f5f5f5] rounded-none border border-[#dcdcdc] space-y-3"
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-mono text-xs font-bold text-[#000e8a] uppercase bg-[#f0f1f3] px-2 py-0.5 rounded border border-[#dcdcdc]">
                          {prod.sku}
                        </span>
                        <span className={`text-[10px] px-2 py-0.5 rounded-full font-bold uppercase ${
                          prod.category === 'boys' ? 'bg-[#000e8a]/15 text-[#000e8a]' : 'bg-[#000e8a]/10 text-[#000e8a]'
                        }`}>
                          {prod.category === 'boys' ? 'Boys Squad' : 'Girls Magic'}
                        </span>
                        <span className="text-[10px] bg-[#f5f5f5] px-2 py-0.5 rounded-full text-[#111111] capitalize">
                          {prod.subcategory}
                        </span>
                        <span className="text-[#8a8a8a] text-xs">&bull;</span>
                        <span className="text-xs text-[#5e5e5e] font-mono">Folder: {prod.folderName}</span>
                      </div>

                      <div className="font-mono text-right text-xs">
                        <span className="font-bold text-[#000e8a] text-sm">₹{prod.price}</span>
                        <span className="text-[#8a8a8a] line-through text-[11px] ml-1.5">₹{prod.originalPrice}</span>
                        <span className="text-[#111111] text-[11px] ml-2">Cost: ₹{prod.costPrice}</span>
                      </div>
                    </div>

                    <div className="text-sm font-bold text-[#111111]">
                      {prod.title}
                    </div>

                    {/* 5-Photo Gallery Thumbnails */}
                    <div>
                      <div className="text-[11px] text-[#5e5e5e] mb-1.5 flex items-center justify-between">
                        <span>Product Photos ({prod.files.length} of 5 matched):</span>
                        <span className="text-[10px] text-[#000e8a]">Slot 1 is Main Hero Photo</span>
                      </div>
                      <div className="grid grid-cols-5 gap-2">
                        {prod.files.map((file, fIdx) => (
                          <div 
                            key={fIdx} 
                            className="relative aspect-3/4 rounded-none overflow-hidden bg-[#111111]/40 border border-[#dcdcdc] group"
                          >
                            <img 
                              src={file.url} 
                              alt={file.name} 
                              className="w-full h-full object-cover" 
                            />
                            <span className="absolute bottom-1 left-1 text-[9px] bg-[#111111]/75 px-1.5 py-0.2 rounded font-mono text-[#111111]">
                              #{fIdx + 1}
                            </span>
                          </div>
                        ))}
                        {/* Placeholder slots if fewer than 5 photos */}
                        {Array.from({ length: Math.max(0, 5 - prod.files.length) }).map((_, phIdx) => (
                          <div 
                            key={`ph-${phIdx}`}
                            className="aspect-3/4 rounded-none border border-dashed border-[#dcdcdc] bg-[#f5f5f5] flex flex-col items-center justify-center text-[#8a8a8a] text-[10px]"
                          >
                            <ImageIcon className="w-4 h-4 mb-1" />
                            <span>Photo {prod.files.length + phIdx + 1}</span>
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Fabric and Specs preview */}
                    <div className="text-[11px] text-[#5e5e5e] bg-[#f0f1f3] p-2.5 rounded-none border border-[#dcdcdc] flex flex-wrap items-center justify-between gap-2">
                      <span><strong>Fabric:</strong> {prod.fabric} ({prod.gsm} GSM)</span>
                      <span><strong>Sizes:</strong> 2-3Y, 4-5Y, 6-7Y, 8-9Y, 10-12Y</span>
                      <span><strong>Tiruppur Mill Standards:</strong> Pre-Shrunk Bio-Washed</span>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* ================= MODAL FOOTER ================= */}
        <div className="px-6 py-4 bg-[#f5f5f5] border-t border-[#dcdcdc] flex items-center justify-between gap-4 shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 bg-[#f5f5f5] hover:bg-[#ececec] text-[#111111] rounded-none text-xs font-semibold transition-colors cursor-pointer"
          >
            Cancel
          </button>

          {detectedProducts.length > 0 && (
            <button
              type="button"
              disabled={isSyncing}
              onClick={handleCommitToDatabase}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-amber-500 to-orange-500 hover:brightness-110 text-[#111111] font-display font-bold text-xs rounded-none shadow-none transition-all cursor-pointer disabled:opacity-50"
            >
              <Database className="w-4 h-4" />
              <span>
                {isSyncing 
                  ? 'Saving to MongoDB Atlas...' 
                  : `Publish All ${detectedProducts.length} Products to Store & MongoDB`}
              </span>
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
