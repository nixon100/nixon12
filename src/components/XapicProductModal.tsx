import React, { useState } from 'react';
import { Product, ProductReview } from '../types';
import { submitProductReview } from '../services/api';
import {
  getCompleteProduct,
  standardSizeChart,
  checkDeliveryPincode,
  DeliveryCheckResult,
} from '../data/productEnricher';
import {
  X,
  Star,
  ThumbsUp,
  ThumbsDown,
  Heart,
  Check,
  AlertCircle,
  ShoppingBag,
  ArrowLeft,
} from 'lucide-react';

interface XapicProductModalProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  onAddToCart: (productId: string, size: string, color?: string) => void;
  onBuyNow: (productId: string, size: string, color?: string) => void;
  onToggleWishlist: (productId: string) => void;
  isWishlisted: boolean;
  onShowToast: (msg: string, isSuccess?: boolean) => void;
  cartItemCount?: number;
  onOpenBag?: () => void;
  relatedProducts?: Product[];
  onSelectRelated?: (product: Product) => void;
}

const formatSize = (sz: string) => sz.replace(/(\d+)\s*-\s*(\d+)/g, '$1–$2');

export const XapicProductModal: React.FC<XapicProductModalProps> = ({
  product: rawProduct,
  isOpen,
  onClose,
  onAddToCart,
  onBuyNow,
  onToggleWishlist,
  isWishlisted,
  onShowToast,
  cartItemCount = 0,
  onOpenBag,
  relatedProducts = [],
  onSelectRelated,
}) => {
  const product = getCompleteProduct(rawProduct);

  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [selectedColor, setSelectedColor] = useState(product.colors?.[0]?.name || 'Jet Black');
  const [selectedSize, setSelectedSize] = useState(product.sizes[0] || '4-5Y');

  const [pincodeInput, setPincodeInput] = useState('641601');
  const [deliveryResult, setDeliveryResult] = useState<DeliveryCheckResult | null>(() =>
    checkDeliveryPincode('641601')
  );

  const [isSizeChartOpen, setIsSizeChartOpen] = useState(false);
  const [sizeUnit, setSizeUnit] = useState<'inches' | 'cm'>('inches');
  const [isWriteReviewOpen, setIsWriteReviewOpen] = useState(false);
  const [isImageLightboxOpen, setIsImageLightboxOpen] = useState(false);

  const [reviewsList, setReviewsList] = useState<ProductReview[]>(product.reviews || []);
  const [votedReviews, setVotedReviews] = useState<Record<string, 'up' | 'down'>>({});

  const [newRating, setNewRating] = useState(5);
  const [newReviewTitle, setNewReviewTitle] = useState('');
  const [newReviewComment, setNewReviewComment] = useState('');
  const [newReviewAuthor, setNewReviewAuthor] = useState('');
  const [newReviewCity, setNewReviewCity] = useState('');
  const [newFitFeedback, setNewFitFeedback] = useState<'True to size' | 'Runs small' | 'Runs large'>(
    'True to size'
  );

  const discountPercent =
    product.originalPrice > product.price
      ? Math.round(((product.originalPrice - product.price) / product.originalPrice) * 100)
      : 0;

  const images = product.images && product.images.length > 0 ? product.images : [product.image];

  const handleCheckPincode = (e: React.FormEvent) => {
    e.preventDefault();
    const result = checkDeliveryPincode(pincodeInput);
    setDeliveryResult(result);
    if (result.isDeliverable) {
      onShowToast(`Deliverable to ${result.city} (${result.pincode})`);
    } else {
      onShowToast('Please enter a valid 6-digit postal code', false);
    }
  };

  const handleVoteReview = (reviewId: string, type: 'up' | 'down') => {
    if (votedReviews[reviewId]) {
      onShowToast('Already recorded feedback for this review');
      return;
    }
    setVotedReviews((prev) => ({ ...prev, [reviewId]: type }));
    setReviewsList((prev) =>
      prev.map((r) => {
        if (r.id === reviewId) {
          return {
            ...r,
            helpfulCount: type === 'up' ? r.helpfulCount + 1 : r.helpfulCount,
            unhelpfulCount: type === 'down' ? (r.unhelpfulCount || 0) + 1 : r.unhelpfulCount,
          };
        }
        return r;
      })
    );
  };

  const handleSubmitReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReviewTitle.trim() || !newReviewComment.trim()) {
      onShowToast('Please fill in both title and comment', false);
      return;
    }

    const createdReview: ProductReview = {
      id: `user-rev-${Date.now()}`,
      author: newReviewAuthor.trim() || 'Verified Buyer',
      location: newReviewCity.trim() ? `${newReviewCity.trim()}, India` : 'Verified Buyer, India',
      rating: newRating,
      date: 'Just now',
      title: newReviewTitle.trim(),
      comment: newReviewComment.trim(),
      verifiedBuyer: true,
      helpfulCount: 1,
      sizeBought: selectedSize,
      fitFeedback: newFitFeedback,
    };

    setReviewsList([createdReview, ...reviewsList]);
    setIsWriteReviewOpen(false);
    setNewReviewTitle('');
    setNewReviewComment('');
    setNewReviewAuthor('');
    setNewReviewCity('');
    submitProductReview({
      productId: product.id,
      author: createdReview.author,
      location: createdReview.location,
      rating: createdReview.rating,
      title: createdReview.title,
      comment: createdReview.comment,
      sizeBought: selectedSize,
      fitFeedback: newFitFeedback,
    }).catch(console.warn);
    onShowToast('Thank you! Your review has been published.');
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#FAFAF8] text-[#141413] w-full h-full min-h-screen">
      {/* Couture Top Bar */}
      <header className="sticky top-0 z-40 w-full bg-[#FAFAF8]/95 backdrop-blur-md border-b border-[#E6E3DC]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 h-14 sm:h-16 md:h-[72px] grid grid-cols-[1fr_auto_1fr] items-center gap-2 sm:gap-4">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex items-center gap-1.5 sm:gap-2 text-xs font-medium tracking-[0.06em] text-[#4A4741] hover:text-[#141413] transition-colors cursor-pointer w-fit whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4 stroke-[1.6] shrink-0" />
            <span className="sm:hidden">Back</span>
            <span className="hidden sm:inline">Back to Lookbook</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="maison-serif text-lg sm:text-2xl font-medium tracking-[0.2em] text-[#141413] cursor-pointer whitespace-nowrap"
          >
            XAPIC
          </button>

          <div className="flex items-center justify-end gap-2 sm:gap-3">
            {onOpenBag && (
              <button
                type="button"
                onClick={onOpenBag}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-4 py-2 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
                aria-label="Open Bag"
              >
                <ShoppingBag className="w-3.5 h-3.5 stroke-[1.6]" />
                <span className="hidden sm:inline">Bag</span>
                <span className="tabular-nums text-[#C5B08B]">({cartItemCount})</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close product view"
              className="w-9 h-9 border border-[#E6E3DC] hover:border-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] flex items-center justify-center transition-colors cursor-pointer shrink-0"
            >
              <X className="w-4 h-4 stroke-[1.5]" />
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-[1240px] mx-auto px-4 sm:px-8 lg:px-12 pt-5 sm:pt-8 pb-20 sm:pb-24">
        {/* Clean Unboxed Breadcrumb */}
        <div className="mb-6 text-xs text-[#66635C]">
          <button type="button" onClick={onClose} className="hover:text-[#141413] cursor-pointer">
            Home
          </button>
          <span className="mx-2 text-[#C8C3B8]">·</span>
          <button type="button" onClick={onClose} className="hover:text-[#141413] cursor-pointer">
            {product.genderLabel}
          </button>
          <span className="mx-2 text-[#C8C3B8]">·</span>
          <span className="text-[#141413] font-medium">{product.title}</span>
        </div>

        {/* 3-Column Editorial Garment Dossier */}
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_84px_400px] gap-6 lg:gap-8 items-start">
          {/* Column 1: Main Look Portrait */}
          <button
            type="button"
            onClick={() => setIsImageLightboxOpen(true)}
            className="block w-full bg-[#F3F2EE] border border-[#E6E3DC] aspect-[3/4] overflow-hidden cursor-zoom-in"
          >
            <img
              key={selectedImageIndex}
              src={images[selectedImageIndex] || product.image}
              alt={product.title}
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top transition-opacity duration-200"
            />
          </button>

          {/* Column 2: Vertical Thumbnail Rail */}
          <div className="flex lg:flex-col gap-3 overflow-x-auto lg:overflow-visible">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                aria-label={`View photo ${idx + 1}`}
                className={`w-[68px] lg:w-full shrink-0 border bg-[#F3F2EE] aspect-[3/4] overflow-hidden transition-all cursor-pointer ${
                  selectedImageIndex === idx
                    ? 'opacity-100 border-[#141413]'
                    : 'opacity-50 border-[#E6E3DC] hover:opacity-100 hover:border-[#9A7B4F]'
                }`}
              >
                <img
                  src={img}
                  alt={`${product.title} view ${idx + 1}`}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover object-top"
                />
              </button>
            ))}
          </div>

          {/* Column 3: Contiguous Couture Purchase Dossier */}
          <div className="border border-[#E6E3DC] bg-white px-5 py-6 sm:px-7 sm:pt-9 sm:pb-8 relative">
            <button
              type="button"
              onClick={() => onToggleWishlist(product.id)}
              aria-label={isWishlisted ? 'Saved in favourites' : 'Save to favourites'}
              className={`absolute top-4 right-4 sm:top-5 sm:right-5 w-10 h-10 border flex items-center justify-center transition-colors cursor-pointer ${
                isWishlisted
                  ? 'bg-[#141413] border-[#141413] text-[#FAFAF8]'
                  : 'border-[#E6E3DC] bg-[#FAFAF8] text-[#141413] hover:border-[#141413]'
              }`}
            >
              <Heart className={`w-4 h-4 stroke-[1.5] ${isWishlisted ? 'fill-current' : ''}`} />
            </button>

            <p className="text-xs font-medium tracking-[0.12em] text-[#9A7B4F] mb-2 pr-12">
              {product.genderLabel} · {product.gsm || 220} GSM
            </p>

            <h1 className="maison-serif text-2xl sm:text-[34px] font-normal text-[#141413] leading-tight mb-3 pr-10">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-3 mb-2 tabular-nums">
              <span className="text-lg font-semibold text-[#141413]">
                ₹{product.price.toLocaleString('en-IN')}
              </span>
              {product.originalPrice > product.price && (
                <span className="text-xs text-[#8E8A80] line-through">
                  MRP ₹{product.originalPrice.toLocaleString('en-IN')}
                </span>
              )}
              {discountPercent > 0 && (
                <span className="text-xs font-medium text-[#9A7B4F]">
                  Save {discountPercent}%
                </span>
              )}
            </div>

            <div className="flex items-center justify-between text-xs text-[#66635C] pb-6 mb-6 border-b border-[#E6E3DC]">
              <span>Inclusive of all taxes</span>
              <span className="inline-flex items-center gap-1 text-[#141413] font-medium tabular-nums">
                <Star className="w-3.5 h-3.5 fill-[#9A7B4F] text-[#9A7B4F]" />
                {product.rating}
              </span>
            </div>

            <p className="text-[13.5px] leading-relaxed text-[#4A4741] mb-7">
              {product.longDescription || product.description}
            </p>

            {/* Shade Selector */}
            {product.colors && product.colors.length > 0 && (
              <div className="mb-6">
                <div className="flex justify-between text-xs text-[#66635C] mb-2.5">
                  <span>Shade</span>
                  <span className="text-[#141413] font-medium">{selectedColor}</span>
                </div>
                <div className="flex gap-2.5 flex-wrap">
                  {product.colors.map((col) => (
                    <button
                      key={col.name}
                      type="button"
                      onClick={() => setSelectedColor(col.name)}
                      title={col.name}
                      aria-label={`Color ${col.name}`}
                      className={`w-8 h-8 rounded-full border border-[#CFCAC0] transition-transform hover:scale-105 cursor-pointer ${
                        selectedColor === col.name ? 'ring-2 ring-[#141413] ring-offset-2' : ''
                      }`}
                      style={{ backgroundColor: col.hex }}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Size Matrix */}
            <div className="mb-3">
              <div className="flex justify-between text-xs text-[#66635C] mb-2.5">
                <span>Size</span>
                <span className="text-[#141413] font-medium tabular-nums">
                  {formatSize(selectedSize)}
                </span>
              </div>
              <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                {product.sizes.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setSelectedSize(s)}
                    className={`h-10 border text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                      selectedSize === s
                        ? 'bg-[#141413] border-[#141413] text-[#FAFAF8]'
                        : 'border-[#D8D4CA] text-[#141413] hover:border-[#141413]'
                    }`}
                  >
                    {formatSize(s)}
                  </button>
                ))}
              </div>
            </div>

            <div className="text-xs text-[#66635C] mb-6">
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(true)}
                className="underline hover:text-[#141413] cursor-pointer"
              >
                Measurement &amp; Size Guide
              </button>
            </div>

            {/* Action Buttons */}
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => onAddToCart(product.id, selectedSize, selectedColor)}
                className="w-full h-12 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.08em] transition-colors cursor-pointer"
              >
                Add to Bag
              </button>

              <button
                type="button"
                onClick={() => onBuyNow(product.id, selectedSize, selectedColor)}
                className="w-full h-11 border border-[#141413] text-[#141413] hover:bg-[#F3F2EE] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer tabular-nums"
              >
                Buy Now · ₹{product.price.toLocaleString('en-IN')}
              </button>
            </div>

            <p className="text-xs text-[#66635C] mt-4 leading-relaxed">
              Use code <strong className="text-[#141413]">DWL40</strong> for 15% Club savings ·
              Complimentary express shipping above ₹999
            </p>
          </div>
        </div>

        {/* Specifications & Delivery Check */}
        <div className="mt-16 pt-12 border-t border-[#E6E3DC] grid grid-cols-1 md:grid-cols-2 gap-12">
          <div className="space-y-4">
            <h2 className="maison-serif text-2xl font-normal text-[#141413]">
              Dispatch &amp; Delivery Check
            </h2>
            <p className="text-sm text-[#66635C] leading-relaxed">
              Direct dispatch within 24 hours from Kangeyam Road Looms, Tiruppur. 15-day effortless
              size exchange across 19,000+ Indian postal codes.
            </p>
            <form onSubmit={handleCheckPincode} className="flex gap-2">
              <input
                type="text"
                maxLength={6}
                value={pincodeInput}
                onChange={(e) => setPincodeInput(e.target.value.replace(/\D/g, ''))}
                placeholder="Enter 6-digit PIN"
                className="flex-1 h-11 px-4 bg-white border border-[#D8D4CA] text-sm focus:outline-none focus:border-[#141413] tabular-nums"
              />
              <button
                type="submit"
                className="px-6 h-11 bg-[#141413] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] hover:bg-[#2C2B28] transition-colors cursor-pointer"
              >
                Check
              </button>
            </form>
            {deliveryResult && (
              <div className="text-xs">
                {deliveryResult.isDeliverable ? (
                  <p className="text-[#141413] font-medium flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#9A7B4F] shrink-0" />
                    <span>
                      {deliveryResult.deliveryDateText} ({deliveryResult.city})
                    </span>
                  </p>
                ) : (
                  <p className="text-[#9F2B2B] flex items-center gap-2">
                    <AlertCircle className="w-4 h-4 shrink-0" />
                    <span>{deliveryResult.deliveryDateText}</span>
                  </p>
                )}
              </div>
            )}
          </div>

          <div className="space-y-4">
            <h2 className="maison-serif text-2xl font-normal text-[#141413]">
              Atelier Fabric &amp; Provenance
            </h2>
            <p className="text-sm text-[#66635C] leading-relaxed">
              {product.fabricCare ||
                '100% bio-washed combed cotton knitted at Tiruppur. Cold machine wash inside out.'}
            </p>
            <dl className="divide-y divide-[#E6E3DC] border-y border-[#E6E3DC] text-xs sm:text-[13px]">
              <div className="flex justify-between py-2.5">
                <dt className="text-[#66635C]">Fabric Weight</dt>
                <dd className="font-medium text-[#141413] tabular-nums">{product.gsm || 220} GSM</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#66635C]">Origin</dt>
                <dd className="font-medium text-[#141413]">Tiruppur, Tamil Nadu</dd>
              </div>
              <div className="flex justify-between py-2.5">
                <dt className="text-[#66635C]">Atelier Reference</dt>
                <dd className="font-medium text-[#141413] tabular-nums">
                  {product.sku || `XAP-${product.id}`}
                </dd>
              </div>
            </dl>
          </div>
        </div>

        {/* Verified Client Reviews */}
        <section className="mt-16 pt-12 border-t border-[#E6E3DC] space-y-6">
          <div className="flex items-end justify-between gap-4 flex-wrap">
            <div>
              <h2 className="maison-serif text-3xl font-normal text-[#141413]">
                Verified Client Reviews
                <span className="xiv-count-sup">({reviewsList.length})</span>
              </h2>
              <p className="text-xs text-[#66635C] mt-1 tabular-nums">
                {product.rating} / 5.0 average · {product.reviewsCount.toLocaleString('en-IN')}{' '}
                ratings
              </p>
            </div>
            <button
              type="button"
              onClick={() => setIsWriteReviewOpen(true)}
              className="px-5 h-10 border border-[#141413] text-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
            >
              Write a Review
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {reviewsList.slice(0, 6).map((rev) => (
              <div key={rev.id} className="p-6 border border-[#E6E3DC] bg-white space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="maison-serif text-xl text-[#141413]">{rev.title}</span>
                  <span className="text-xs font-medium tabular-nums flex items-center gap-1 text-[#141413]">
                    {rev.rating}.0 <Star className="w-3.5 h-3.5 fill-[#9A7B4F] text-[#9A7B4F]" />
                  </span>
                </div>
                <p className="text-[13px] text-[#4A4741] leading-relaxed">{rev.comment}</p>
                <div className="pt-3 border-t border-[#E6E3DC] flex items-center justify-between text-xs text-[#66635C]">
                  <span>
                    <strong className="text-[#141413] font-medium">{rev.author}</strong> ·{' '}
                    {rev.location}
                  </span>
                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={() => handleVoteReview(rev.id, 'up')}
                      className="inline-flex items-center gap-1 hover:text-[#141413] cursor-pointer"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      <span className="tabular-nums">{rev.helpfulCount}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => handleVoteReview(rev.id, 'down')}
                      className="hover:text-[#141413] cursor-pointer"
                    >
                      <ThumbsDown className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Related Silhouettes */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E6E3DC]">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="maison-serif text-3xl font-normal text-[#141413]">
                You May Also Appreciate
              </h2>
              <button
                type="button"
                onClick={onClose}
                className="text-xs text-[#66635C] underline hover:text-[#141413] cursor-pointer"
              >
                View All
              </button>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5 sm:gap-7">
              {relatedProducts.slice(0, 4).map((rp) => (
                <article
                  key={rp.id}
                  onClick={() => {
                    if (onSelectRelated) {
                      setSelectedImageIndex(0);
                      setSelectedSize(rp.sizes[0] || '4-5Y');
                      setSelectedColor(rp.colors?.[0]?.name || 'Jet Black');
                      onSelectRelated(rp);
                    }
                  }}
                  className="group cursor-pointer"
                >
                  <div className="border border-[#E6E3DC] bg-[#F3F2EE] aspect-[3/4] overflow-hidden mb-3">
                    <img
                      src={rp.image}
                      alt={rp.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="maison-serif text-lg text-[#141413] truncate">{rp.title}</h3>
                    <span className="text-xs font-medium tabular-nums shrink-0">
                      ₹{rp.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>

      {/* Size Guide Modal */}
      {isSizeChartOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsSizeChartOpen(false)} />
          <div className="relative bg-[#FAFAF8] border border-[#E6E3DC] max-w-2xl w-full p-6 sm:p-8 z-10 shadow-2xl">
            <div className="flex items-center justify-between mb-4">
              <h3 className="maison-serif text-2xl sm:text-3xl font-normal">Measurement Guide</h3>
              <button
                type="button"
                onClick={() => setIsSizeChartOpen(false)}
                className="w-9 h-9 flex items-center justify-center hover:bg-[#141413] hover:text-[#FAFAF8] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex items-center justify-between gap-4 mb-5">
              <p className="text-xs text-[#66635C]">Tailoring dimensions for {product.title}</p>
              <div className="inline-flex border border-[#D8D4CA]">
                <button
                  type="button"
                  onClick={() => setSizeUnit('inches')}
                  className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    sizeUnit === 'inches'
                      ? 'bg-[#141413] text-[#FAFAF8]'
                      : 'bg-white text-[#66635C]'
                  }`}
                >
                  Inches
                </button>
                <button
                  type="button"
                  onClick={() => setSizeUnit('cm')}
                  className={`px-3 py-1.5 text-xs font-medium cursor-pointer ${
                    sizeUnit === 'cm' ? 'bg-[#141413] text-[#FAFAF8]' : 'bg-white text-[#66635C]'
                  }`}
                >
                  CM
                </button>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-xs text-center bg-white">
                <thead>
                  <tr className="bg-[#F3F2EE] font-medium text-[#141413]">
                    <th className="border border-[#E6E3DC] px-3 py-2.5">Size</th>
                    <th className="border border-[#E6E3DC] px-3 py-2.5">Age</th>
                    <th className="border border-[#E6E3DC] px-3 py-2.5">Chest</th>
                    <th className="border border-[#E6E3DC] px-3 py-2.5">Length</th>
                    <th className="border border-[#E6E3DC] px-3 py-2.5">Sleeve</th>
                    <th className="border border-[#E6E3DC] px-3 py-2.5">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="tabular-nums">
                  {standardSizeChart.map((row) => (
                    <tr
                      key={row.size}
                      className={selectedSize.startsWith(row.size) ? 'bg-[#F3F2EE] font-semibold' : ''}
                    >
                      <td className="border border-[#E6E3DC] px-3 py-2.5">{formatSize(row.size)}</td>
                      <td className="border border-[#E6E3DC] px-3 py-2.5 text-[#66635C]">{row.age}</td>
                      <td className="border border-[#E6E3DC] px-3 py-2.5">
                        {sizeUnit === 'inches' ? `${row.chestInches}"` : `${row.chestCm} cm`}
                      </td>
                      <td className="border border-[#E6E3DC] px-3 py-2.5">
                        {sizeUnit === 'inches' ? `${row.lengthInches}"` : `${row.lengthCm} cm`}
                      </td>
                      <td className="border border-[#E6E3DC] px-3 py-2.5">
                        {sizeUnit === 'inches' ? `${row.sleeveInches}"` : `${row.sleeveCm} cm`}
                      </td>
                      <td className="border border-[#E6E3DC] px-3 py-2.5">
                        {sizeUnit === 'inches' ? `${row.shoulderInches}"` : `${row.shoulderCm} cm`}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Write Review Modal */}
      {isWriteReviewOpen && (
        <div className="fixed inset-0 z-60 overflow-y-auto flex items-center justify-center p-4">
          <div className="fixed inset-0 drawer-backdrop" onClick={() => setIsWriteReviewOpen(false)} />
          <div className="relative bg-[#FAFAF8] border border-[#E6E3DC] max-w-lg w-full p-6 sm:p-8 z-10 space-y-5 shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E6E3DC] pb-4">
              <h3 className="maison-serif text-2xl font-normal">Share Your Impression</h3>
              <button
                type="button"
                onClick={() => setIsWriteReviewOpen(false)}
                className="w-9 h-9 flex items-center justify-center hover:bg-[#141413] hover:text-[#FAFAF8] cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex items-center gap-1.5">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => setNewRating(star)}
                    className="p-1 cursor-pointer"
                  >
                    <Star
                      className={`w-5 h-5 ${
                        star <= newRating ? 'text-[#9A7B4F] fill-[#9A7B4F]' : 'text-[#D8D4CA]'
                      }`}
                    />
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-2">
                {(['Runs small', 'True to size', 'Runs large'] as const).map((fit) => (
                  <button
                    key={fit}
                    type="button"
                    onClick={() => setNewFitFeedback(fit)}
                    className={`py-2.5 text-xs border font-medium cursor-pointer transition-colors ${
                      newFitFeedback === fit
                        ? 'border-[#141413] bg-[#141413] text-[#FAFAF8]'
                        : 'border-[#D8D4CA] bg-white text-[#4A4741]'
                    }`}
                  >
                    {fit}
                  </button>
                ))}
              </div>
              <input
                type="text"
                required
                value={newReviewTitle}
                onChange={(e) => setNewReviewTitle(e.target.value)}
                placeholder="Review headline *"
                className="w-full h-11 px-3.5 bg-white border border-[#D8D4CA] text-sm focus:outline-none focus:border-[#141413]"
              />
              <textarea
                rows={3}
                required
                value={newReviewComment}
                onChange={(e) => setNewReviewComment(e.target.value)}
                placeholder="Share your thoughts on fabric weight, comfort, and fit... *"
                className="w-full p-3.5 bg-white border border-[#D8D4CA] text-sm focus:outline-none focus:border-[#141413]"
              />
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="text"
                  value={newReviewAuthor}
                  onChange={(e) => setNewReviewAuthor(e.target.value)}
                  placeholder="Your name"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D4CA] text-sm focus:outline-none focus:border-[#141413]"
                />
                <input
                  type="text"
                  value={newReviewCity}
                  onChange={(e) => setNewReviewCity(e.target.value)}
                  placeholder="City"
                  className="w-full h-11 px-3.5 bg-white border border-[#D8D4CA] text-sm focus:outline-none focus:border-[#141413]"
                />
              </div>
              <button
                type="submit"
                className="w-full h-12 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.08em] transition-colors cursor-pointer"
              >
                Publish Review
              </button>
            </form>
          </div>
        </div>
      )}

      {/* Fullscreen Lightbox */}
      {isImageLightboxOpen && (
        <div className="fixed inset-0 z-70 bg-[#141413] flex flex-col justify-between p-6 text-[#FAFAF8]">
          <div className="flex justify-between items-center">
            <span className="text-xs font-medium tracking-[0.12em] tabular-nums text-[#E6DFD3]">
              {product.title} · 0{selectedImageIndex + 1} / 0{images.length}
            </span>
            <button
              type="button"
              onClick={() => setIsImageLightboxOpen(false)}
              className="p-2 hover:text-[#C5B08B] transition-colors cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>
          </div>
          <div className="flex items-center justify-center max-h-[78vh]">
            <img
              src={images[selectedImageIndex] || product.image}
              alt="Fullscreen garment detail"
              referrerPolicy="no-referrer"
              className="max-h-[75vh] max-w-full object-contain"
            />
          </div>
          <div className="flex justify-center gap-2 overflow-x-auto">
            {images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setSelectedImageIndex(idx)}
                className={`w-12 h-16 overflow-hidden border transition-all cursor-pointer ${
                  selectedImageIndex === idx
                    ? 'border-[#C5B08B] opacity-100'
                    : 'border-transparent opacity-45 hover:opacity-80'
                }`}
              >
                <img src={img} alt="thumb" className="w-full h-full object-cover" />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
