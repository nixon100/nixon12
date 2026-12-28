import React, { useState, useEffect } from 'react';
import { CartItem, PlacedOrder, Product, ShippingAddress } from '../types';
import { Check, Download, Heart, ArrowRight, ArrowLeft } from 'lucide-react';

interface XapicBagCheckoutPageProps {
  mode: 'bag' | 'checkout';
  initialBagTab?: 'bag' | 'favourites';
  cart: CartItem[];
  favouriteProducts?: Product[];
  allProducts?: Product[];
  subtotal: number;
  discountAmount: number;
  discountRate: number;
  couponCode: string;
  couponInput: string;
  shippingFee: number;
  finalTotal: number;
  shippingProgressPct: number;
  checkoutStep: 1 | 2 | 3;
  shippingAddress: ShippingAddress;
  paymentMethod: 'upi' | 'card' | 'cod';
  isProcessingPayment: boolean;
  confirmedOrder: PlacedOrder | null;
  recommendedProducts: Product[];
  onBackToShop: () => void;
  onGoToBag: () => void;
  onProceedToCheckout: () => void;
  onChangeQuantity: (idx: number, delta: number) => void;
  onRemoveCartItem: (idx: number) => void;
  onToggleWishlist?: (productId: string) => void;
  onAddToCart?: (productId: string, size: string, color?: string) => void;
  onCouponInputChange: (val: string) => void;
  onApplyCoupon: (codeOverride?: string) => void;
  onRemoveCoupon: () => void;
  onSetCheckoutStep: (step: 1 | 2 | 3) => void;
  onUpdateShippingAddress: (addr: ShippingAddress) => void;
  onSetPaymentMethod: (method: 'upi' | 'card' | 'cod') => void;
  onProcessPayment: () => void;
  onDownloadInvoice: () => void;
  onOpenProduct: (product: Product) => void;
}

const formatSize = (sz: string) => sz.replace(/(\d+)\s*-\s*(\d+)/g, '$1–$2');

export const XapicBagCheckoutPage: React.FC<XapicBagCheckoutPageProps> = ({
  mode,
  initialBagTab = 'bag',
  cart,
  favouriteProducts = [],
  allProducts = [],
  subtotal,
  discountAmount,
  discountRate,
  couponCode,
  couponInput,
  shippingFee,
  finalTotal,
  shippingProgressPct,
  checkoutStep,
  shippingAddress,
  paymentMethod,
  isProcessingPayment,
  confirmedOrder,
  recommendedProducts,
  onBackToShop,
  onGoToBag,
  onProceedToCheckout,
  onChangeQuantity,
  onRemoveCartItem,
  onToggleWishlist,
  onAddToCart,
  onCouponInputChange,
  onApplyCoupon,
  onRemoveCoupon,
  onSetCheckoutStep,
  onUpdateShippingAddress,
  onSetPaymentMethod,
  onProcessPayment,
  onDownloadInvoice,
  onOpenProduct,
}) => {
  const [bagTab, setBagTab] = useState<'bag' | 'favourites'>(initialBagTab);
  const [agreedTerms, setAgreedTerms] = useState(true);

  useEffect(() => {
    setBagTab(initialBagTab);
  }, [initialBagTab]);

  const totalQty = cart.reduce((sum, item) => sum + item.qty, 0);

  const findColorHex = (item: CartItem) => {
    const prod = allProducts.find((p) => p.id === item.id);
    if (!prod || !prod.colors || prod.colors.length === 0) return '#141413';
    const match = prod.colors.find((c) => c.name === item.color);
    return match?.hex || prod.colors[0].hex;
  };

  /* =========================================================================
     VIEW A: SHOPPING BAG & FAVOURITES
     ========================================================================= */
  if (mode === 'bag') {
    return (
      <main className="max-w-[1320px] w-full mx-auto px-4 sm:px-8 lg:px-12 py-8 sm:py-12 pb-20 sm:pb-24 flex-1">
        <button
          type="button"
          onClick={onBackToShop}
          className="inline-flex items-center gap-2 text-xs font-medium tracking-[0.06em] text-[#66635C] hover:text-[#141413] mb-5 sm:mb-6 cursor-pointer transition-colors"
        >
          <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
          <span>Continue Browsing</span>
        </button>

        <div className="flex flex-wrap items-end justify-between gap-4 pb-5 sm:pb-6 mb-7 sm:mb-8 border-b border-[#E6E3DC]">
          <h1 className="maison-serif text-3xl sm:text-5xl font-normal text-[#141413]">
            {bagTab === 'bag' ? 'Shopping Bag' : 'Saved Favourites'}
          </h1>

          <div className="w-full sm:w-auto grid grid-cols-2 sm:flex items-center gap-1 bg-[#F3F2EE] p-1">
            <button
              type="button"
              onClick={() => setBagTab('bag')}
              className={`px-4 py-2 text-xs font-medium tracking-[0.04em] transition-colors cursor-pointer ${
                bagTab === 'bag'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#66635C] hover:text-[#141413]'
              }`}
            >
              Shopping Bag <span className="tabular-nums">({totalQty})</span>
            </button>

            <button
              type="button"
              onClick={() => setBagTab('favourites')}
              className={`px-4 py-2 text-xs font-medium tracking-[0.04em] inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                bagTab === 'favourites'
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#66635C] hover:text-[#141413]'
              }`}
            >
              <Heart
                className={`w-3.5 h-3.5 stroke-[1.6] ${
                  bagTab === 'favourites' ? 'fill-[#141413] text-[#141413]' : ''
                }`}
              />
              <span>
                Favourites <span className="tabular-nums">({favouriteProducts.length})</span>
              </span>
            </button>
          </div>
        </div>

        {bagTab === 'bag' ? (
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-10 lg:gap-14 items-start">
            <section className="border-b border-[#E6E3DC] pb-10">
              {cart.length > 0 && (
                <div className="mb-8 pb-6 border-b border-[#E6E3DC]">
                  <div className="flex justify-between text-xs mb-2.5">
                    <span className="font-medium text-[#141413]">
                      {subtotal >= 999
                        ? 'Complimentary Express Shipping Unlocked'
                        : `Add ₹${(999 - subtotal).toLocaleString('en-IN')} for Complimentary Express Shipping`}
                    </span>
                    <span className="text-[#66635C] tabular-nums">₹999</span>
                  </div>
                  <div className="w-full h-1 bg-[#E6E3DC] overflow-hidden">
                    <div
                      className="h-full bg-[#9A7B4F] transition-all duration-500"
                      style={{ width: `${shippingProgressPct}%` }}
                    />
                  </div>
                </div>
              )}

              {cart.length === 0 ? (
                <div className="py-16 text-center space-y-4">
                  <p className="maison-serif text-3xl text-[#141413]">Your bag is currently empty</p>
                  <p className="text-sm text-[#66635C] max-w-sm mx-auto">
                    Explore pure 220 GSM combed cotton pieces crafted at our Tiruppur atelier.
                  </p>
                  <button
                    type="button"
                    onClick={onBackToShop}
                    className="mt-2 px-8 h-12 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.08em] transition-colors cursor-pointer"
                  >
                    Explore Collection
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                  {cart.map((item, idx) => (
                    <div
                      key={`${item.id}-${item.size}-${item.color || 'std'}`}
                      className="grid grid-cols-[1fr_40px] gap-3.5"
                    >
                      <div>
                        <div className="relative border border-[#E6E3DC] bg-[#F3F2EE] aspect-[3/4] overflow-hidden mb-3">
                          <img
                            src={item.image}
                            alt={item.title}
                            referrerPolicy="no-referrer"
                            className="w-full h-full object-cover object-top"
                          />
                          {onToggleWishlist && (
                            <button
                              type="button"
                              onClick={() => onToggleWishlist(item.id)}
                              aria-label="Save to favourites"
                              className="absolute right-3 bottom-3 w-9 h-9 bg-[#FAFAF8]/90 hover:bg-[#141413] hover:text-[#FAFAF8] flex items-center justify-center transition-colors cursor-pointer"
                            >
                              <Heart className="w-3.5 h-3.5 stroke-[1.6]" />
                            </button>
                          )}
                        </div>
                        <div className="flex items-baseline justify-between gap-2">
                          <p className="maison-serif text-lg text-[#141413] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs font-medium tabular-nums shrink-0">
                            ₹{(item.price * item.qty).toLocaleString('en-IN')}
                          </p>
                        </div>
                        {item.color && (
                          <p className="text-xs text-[#66635C] mt-0.5">{item.color}</p>
                        )}
                      </div>

                      {/* Vertical Control Rail */}
                      <div className="flex flex-col items-center gap-3.5 pt-1">
                        <button
                          type="button"
                          onClick={() => onRemoveCartItem(idx)}
                          aria-label="Remove item"
                          className="text-xl leading-none text-[#66635C] hover:text-[#141413] mb-3 cursor-pointer"
                        >
                          &times;
                        </button>

                        <span className="text-[11px] font-medium text-[#141413] text-center leading-tight tabular-nums">
                          {formatSize(item.size)}
                        </span>

                        <span
                          className="w-6 h-6 rounded-full border border-[#CFCAC0]"
                          style={{ backgroundColor: findColorHex(item) }}
                          title={item.color || 'Selected shade'}
                        />

                        <div className="flex flex-col border border-[#D8D4CA] w-8 bg-white">
                          <button
                            type="button"
                            onClick={() => onChangeQuantity(idx, 1)}
                            aria-label="Increase quantity"
                            className="h-8 sm:h-7 border-b border-[#D8D4CA] flex items-center justify-center text-xs hover:bg-[#141413] hover:text-[#FAFAF8] cursor-pointer"
                          >
                            +
                          </button>
                          <span className="h-7 flex items-center justify-center text-xs font-medium tabular-nums">
                            {item.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => onChangeQuantity(idx, -1)}
                            aria-label="Decrease quantity"
                            className="h-8 sm:h-7 border-t border-[#D8D4CA] flex items-center justify-center text-xs hover:bg-[#141413] hover:text-[#FAFAF8] cursor-pointer"
                          >
                            −
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Right Sticky Order Summary Card */}
            <aside className="lg:sticky lg:top-24 border border-[#E6E3DC] bg-white px-5 py-6 sm:px-7 sm:py-8 space-y-5">
              <h2 className="maison-serif text-2xl font-normal text-[#141413]">Order Summary</h2>

              {/* Promo Code Input */}
              <div className="space-y-2">
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={couponInput}
                    onChange={(e) => onCouponInputChange(e.target.value)}
                    placeholder="DWL40 or XAPIC10"
                    className="flex-1 h-10 px-3 bg-[#FAFAF8] border border-[#D8D4CA] text-xs uppercase tracking-wider focus:outline-none focus:border-[#141413]"
                  />
                  <button
                    type="button"
                    onClick={() => onApplyCoupon()}
                    className="px-4 h-10 border border-[#141413] bg-white hover:bg-[#141413] hover:text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    Apply
                  </button>
                </div>

                {!couponCode ? (
                  <div className="flex gap-2.5 text-xs text-[#66635C]">
                    <button
                      type="button"
                      onClick={() => onApplyCoupon('DWL40')}
                      className="underline hover:text-[#9A7B4F] cursor-pointer"
                    >
                      DWL40 (15%)
                    </button>
                    <span>·</span>
                    <button
                      type="button"
                      onClick={() => onApplyCoupon('XAPIC10')}
                      className="underline hover:text-[#9A7B4F] cursor-pointer"
                    >
                      XAPIC10 (10%)
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between text-xs bg-[#F3F2EE] border border-[#E6E3DC] px-3 py-2">
                    <span>
                      <strong className="font-medium">{couponCode}</strong> (
                      {Math.round(discountRate * 100)}% off)
                    </span>
                    <button
                      type="button"
                      onClick={onRemoveCoupon}
                      className="underline text-[#9A7B4F] cursor-pointer"
                    >
                      Remove
                    </button>
                  </div>
                )}
              </div>

              <div className="space-y-2.5 text-xs sm:text-[13px] pt-2 tabular-nums">
                <div className="flex justify-between text-[#4A4741]">
                  <span>Subtotal</span>
                  <span>₹{subtotal.toLocaleString('en-IN')}</span>
                </div>
                {discountAmount > 0 && (
                  <div className="flex justify-between text-[#9A7B4F] font-medium">
                    <span>Privilege ({couponCode})</span>
                    <span>−₹{discountAmount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#4A4741]">
                  <span>Express Shipping</span>
                  <span>{shippingFee === 0 ? 'Complimentary' : `₹${shippingFee}`}</span>
                </div>
              </div>

              <div className="h-px bg-[#E6E3DC]" />

              <div className="flex justify-between items-baseline font-medium tabular-nums">
                <span className="text-xs tracking-[0.08em] text-[#141413]">
                  TOTAL <small className="font-normal text-[#66635C]">(Tax incl.)</small>
                </span>
                <span className="text-lg text-[#141413]">₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>

              <label className="flex items-start gap-2.5 text-xs text-[#66635C] cursor-pointer">
                <input
                  type="checkbox"
                  checked={agreedTerms}
                  onChange={(e) => setAgreedTerms(e.target.checked)}
                  className="mt-0.5 accent-[#141413]"
                />
                <span>I agree to the Atelier Terms and Conditions</span>
              </label>

              <button
                type="button"
                disabled={cart.length === 0 || !agreedTerms}
                onClick={onProceedToCheckout}
                className="w-full h-12 bg-[#141413] hover:bg-[#2C2B28] disabled:opacity-40 text-[#FAFAF8] text-xs font-medium tracking-[0.08em] transition-colors cursor-pointer"
              >
                Proceed to Checkout
              </button>
            </aside>
          </div>
        ) : (
          /* Favourites View */
          <section className="border-b border-[#E6E3DC] pb-12">
            {favouriteProducts.length === 0 ? (
              <div className="py-16 text-center space-y-4">
                <p className="maison-serif text-3xl text-[#141413]">No saved favourites yet</p>
                <p className="text-sm text-[#66635C]">
                  Tap the heart icon on any silhouette to curate your personal edit.
                </p>
                <button
                  type="button"
                  onClick={onBackToShop}
                  className="px-7 h-11 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
                >
                  Browse Collection
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-6">
                {favouriteProducts.map((p) => (
                  <article key={p.id} className="flex flex-col min-w-0">
                    <button
                      type="button"
                      onClick={() => onOpenProduct(p)}
                      className="block border border-[#E6E3DC] bg-[#F3F2EE] aspect-[3/4] overflow-hidden mb-3 cursor-pointer"
                    >
                      <img
                        src={p.image}
                        alt={p.title}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover object-top"
                      />
                    </button>
                    <div className="flex items-baseline justify-between gap-2 mb-3">
                      <span className="maison-serif text-lg truncate">{p.title}</span>
                      <span className="text-xs font-medium tabular-nums shrink-0">
                        ₹{p.price.toLocaleString('en-IN')}
                      </span>
                    </div>
                    <div className="flex gap-2">
                      {onAddToCart && (
                        <button
                          type="button"
                          onClick={() => onAddToCart(p.id, p.sizes[0] || '4-5Y', p.colors?.[0]?.name)}
                          className="flex-1 h-9 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium cursor-pointer transition-colors"
                        >
                          Add to Bag
                        </button>
                      )}
                      {onToggleWishlist && (
                        <button
                          type="button"
                          onClick={() => onToggleWishlist(p.id)}
                          className="px-3 h-9 border border-[#D8D4CA] hover:border-[#141413] text-sm cursor-pointer"
                        >
                          &times;
                        </button>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Recommended Row */}
        {recommendedProducts.length > 0 && (
          <section className="mt-16 pt-12 border-t border-[#E6E3DC]">
            <div className="flex items-baseline justify-between mb-8">
              <h2 className="maison-serif text-3xl font-normal text-[#141413]">
                Curated Recommendations
              </h2>
              <button
                type="button"
                onClick={onBackToShop}
                className="text-xs text-[#66635C] underline hover:text-[#141413] cursor-pointer"
              >
                See All
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
              {recommendedProducts.slice(0, 4).map((prod) => (
                <article
                  key={prod.id}
                  onClick={() => onOpenProduct(prod)}
                  className="group cursor-pointer"
                >
                  <div className="border border-[#E6E3DC] bg-[#F3F2EE] aspect-[3/4] overflow-hidden mb-3">
                    <img
                      src={prod.image}
                      alt={prod.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top group-hover:scale-[1.03] transition-transform duration-500"
                    />
                  </div>
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="maison-serif text-lg truncate">{prod.title}</h3>
                    <span className="text-xs font-medium tabular-nums shrink-0">
                      ₹{prod.price.toLocaleString('en-IN')}
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}
      </main>
    );
  }

  /* =========================================================================
     VIEW B: MULTI-STEP CHECKOUT
     ========================================================================= */
  return (
    <main className="max-w-[1160px] w-full mx-auto px-5 sm:px-8 lg:px-12 py-12 pb-24 flex-1">
      <button
        type="button"
        onClick={checkoutStep === 3 ? onBackToShop : onGoToBag}
        aria-label="Back to Shopping Bag"
        className="inline-flex items-center gap-2 mb-6 text-xs font-medium tracking-[0.06em] text-[#66635C] hover:text-[#141413] transition-colors cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4 stroke-[1.6]" />
        <span>{checkoutStep === 3 ? 'Return to Storefront' : 'Back to Bag'}</span>
      </button>

      <h1 className="maison-serif text-4xl sm:text-5xl font-normal text-[#141413] mb-6">
        Private Checkout
      </h1>

      {/* Step Tabs */}
      <div className="flex items-center gap-8 pb-5 mb-10 border-b border-[#E6E3DC]">
        {[
          { step: 1 as const, label: '01. Delivery Details' },
          { step: 2 as const, label: '02. Payment' },
          { step: 3 as const, label: '03. Confirmation' },
        ].map((s) => (
          <button
            key={s.step}
            type="button"
            disabled={s.step === 3 && !confirmedOrder}
            onClick={() => {
              if (s.step < 3) onSetCheckoutStep(s.step);
            }}
            className={`text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer disabled:cursor-default tabular-nums ${
              checkoutStep === s.step
                ? 'text-[#141413] border-b border-[#9A7B4F] pb-1'
                : 'text-[#8E8A80] hover:text-[#141413] pb-1'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {checkoutStep !== 3 ? (
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-12 lg:gap-16 items-start">
          <div>
            {checkoutStep === 1 && (
              <div className="space-y-4">
                <h2 className="maison-serif text-2xl font-normal text-[#141413] mb-2">
                  Contact &amp; Delivery Address
                </h2>
                <input
                  type="text"
                  value={shippingAddress.fullName}
                  onChange={(e) =>
                    onUpdateShippingAddress({ ...shippingAddress, fullName: e.target.value })
                  }
                  placeholder="Full Name"
                  className="w-full h-12 border border-[#D8D4CA] bg-white focus:border-[#141413] px-4 text-sm outline-none"
                />
                <input
                  type="text"
                  value={shippingAddress.phone}
                  onChange={(e) =>
                    onUpdateShippingAddress({ ...shippingAddress, phone: e.target.value })
                  }
                  placeholder="Phone (+91)"
                  className="w-full h-12 border border-[#D8D4CA] bg-white focus:border-[#141413] px-4 text-sm outline-none tabular-nums"
                />
                <input
                  type="text"
                  value={shippingAddress.address}
                  onChange={(e) =>
                    onUpdateShippingAddress({ ...shippingAddress, address: e.target.value })
                  }
                  placeholder="Flat / House No., Street & Landmark"
                  className="w-full h-12 border border-[#D8D4CA] bg-white focus:border-[#141413] px-4 text-sm outline-none"
                />
                <div className="grid grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    value={shippingAddress.city}
                    onChange={(e) =>
                      onUpdateShippingAddress({ ...shippingAddress, city: e.target.value })
                    }
                    placeholder="City"
                    className="w-full h-12 border border-[#D8D4CA] bg-white focus:border-[#141413] px-4 text-sm outline-none"
                  />
                  <input
                    type="text"
                    value={shippingAddress.state}
                    onChange={(e) =>
                      onUpdateShippingAddress({ ...shippingAddress, state: e.target.value })
                    }
                    placeholder="State"
                    className="w-full h-12 border border-[#D8D4CA] bg-white focus:border-[#141413] px-4 text-sm outline-none"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3.5">
                  <input
                    type="text"
                    value={shippingAddress.pincode}
                    onChange={(e) =>
                      onUpdateShippingAddress({ ...shippingAddress, pincode: e.target.value })
                    }
                    placeholder="Pincode"
                    className="w-full h-12 border border-[#D8D4CA] bg-white focus:border-[#141413] px-4 text-sm outline-none tabular-nums"
                  />
                  <div className="h-12 border border-[#E6E3DC] bg-[#F3F2EE] px-4 flex items-center text-xs text-[#4A4741]">
                    BlueDart Express · 24h Dispatch
                  </div>
                </div>

                <div className="flex justify-end pt-4">
                  <button
                    type="button"
                    onClick={() => {
                      onSetCheckoutStep(2);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className="inline-flex items-center justify-between gap-6 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] h-12 px-7 text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
                  >
                    <span>Continue to Payment</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}

            {checkoutStep === 2 && (
              <div className="space-y-6">
                <div className="border border-[#E6E3DC] bg-white p-5 flex items-start justify-between gap-4 text-xs sm:text-[13px]">
                  <div>
                    <p className="text-xs font-medium text-[#9A7B4F] mb-1">Delivering To</p>
                    <p className="font-medium text-[#141413]">
                      {shippingAddress.fullName} · {shippingAddress.phone}
                    </p>
                    <p className="text-[#66635C] mt-0.5">
                      {shippingAddress.address}, {shippingAddress.city}, {shippingAddress.state} —{' '}
                      {shippingAddress.pincode}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => onSetCheckoutStep(1)}
                    className="text-xs underline text-[#9A7B4F] hover:text-[#141413] cursor-pointer shrink-0"
                  >
                    Edit
                  </button>
                </div>

                <h2 className="maison-serif text-2xl font-normal text-[#141413]">
                  Select Payment Method
                </h2>

                <div className="space-y-3">
                  {[
                    {
                      id: 'upi' as const,
                      title: 'UPI Instant Pay',
                      subtitle: 'Google Pay, PhonePe, Paytm, BHIM — Zero fee',
                    },
                    {
                      id: 'card' as const,
                      title: 'Credit / Debit Card',
                      subtitle: 'Visa, Mastercard, RuPay — 256-bit encrypted',
                    },
                    {
                      id: 'cod' as const,
                      title: 'Cash on Delivery',
                      subtitle: 'Pay via Cash or UPI when delivered',
                    },
                  ].map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => onSetPaymentMethod(opt.id)}
                      className={`w-full border p-5 flex items-center justify-between text-left transition-colors cursor-pointer ${
                        paymentMethod === opt.id
                          ? 'border-[#141413] bg-white'
                          : 'border-[#E6E3DC] bg-[#FAFAF8] hover:border-[#9A7B4F]'
                      }`}
                    >
                      <div>
                        <p className="text-sm font-medium text-[#141413]">{opt.title}</p>
                        <p className="text-xs text-[#66635C] mt-0.5">{opt.subtitle}</p>
                      </div>
                      <span
                        className={`w-5 h-5 border flex items-center justify-center shrink-0 ${
                          paymentMethod === opt.id
                            ? 'bg-[#141413] border-[#141413] text-[#FAFAF8]'
                            : 'border-[#C8C3B8]'
                        }`}
                      >
                        {paymentMethod === opt.id && <Check className="w-3.5 h-3.5" />}
                      </span>
                    </button>
                  ))}
                </div>

                <div className="flex items-center justify-between gap-3 pt-4">
                  <button
                    type="button"
                    onClick={() => onSetCheckoutStep(1)}
                    className="h-12 px-6 border border-[#D8D4CA] hover:border-[#141413] text-xs font-medium tracking-[0.06em] cursor-pointer"
                  >
                    Back
                  </button>
                  <button
                    type="button"
                    disabled={isProcessingPayment}
                    onClick={onProcessPayment}
                    className="h-12 px-8 bg-[#141413] hover:bg-[#2C2B28] disabled:opacity-50 text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer tabular-nums"
                  >
                    {isProcessingPayment
                      ? 'Confirming Order...'
                      : `Place Order — ₹${finalTotal.toLocaleString('en-IN')}`}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Order Dossier Card */}
          <aside className="border border-[#E6E3DC] bg-white px-7 py-8 relative">
            <div className="flex items-baseline justify-between mb-6 pb-4 border-b border-[#E6E3DC]">
              <h2 className="maison-serif text-2xl font-normal text-[#141413]">Your Order</h2>
              <span className="text-xs font-medium text-[#9A7B4F] tabular-nums">
                {totalQty} {totalQty === 1 ? 'Piece' : 'Pieces'}
              </span>
            </div>

            <div className="flex flex-col gap-5 pb-6 border-b border-[#E6E3DC]">
              {cart.map((item) => (
                <div
                  key={`${item.id}-${item.size}-${item.color || 'std'}`}
                  className="grid grid-cols-[84px_1fr] gap-4"
                >
                  <div className="border border-[#E6E3DC] bg-[#F3F2EE] aspect-[3/4] overflow-hidden">
                    <img
                      src={item.image}
                      alt={item.title}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover object-top"
                    />
                  </div>
                  <div className="flex flex-col justify-between py-0.5 min-w-0">
                    <div>
                      <div className="flex justify-between gap-2 items-baseline">
                        <span className="maison-serif text-base text-[#141413] truncate">
                          {item.title}
                        </span>
                        <button
                          type="button"
                          onClick={onGoToBag}
                          className="text-xs underline text-[#9A7B4F] shrink-0 cursor-pointer"
                        >
                          Edit
                        </button>
                      </div>
                      <p className="text-xs text-[#66635C] mt-1">
                        {formatSize(item.size)}
                        {item.color ? ` · ${item.color}` : ''}
                      </p>
                    </div>
                    <div className="flex justify-between items-baseline text-xs tabular-nums">
                      <span className="text-[#66635C]">Qty {item.qty}</span>
                      <span className="font-medium text-[#141413]">
                        ₹{(item.price * item.qty).toLocaleString('en-IN')}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-5 space-y-2.5 text-xs sm:text-[13px] tabular-nums">
              <div className="flex justify-between text-[#4A4741]">
                <span>Subtotal</span>
                <span>₹{subtotal.toLocaleString('en-IN')}</span>
              </div>
              {discountAmount > 0 && (
                <div className="flex justify-between text-[#9A7B4F] font-medium">
                  <span>Privilege ({couponCode})</span>
                  <span>−₹{discountAmount.toLocaleString('en-IN')}</span>
                </div>
              )}
              <div className="flex justify-between text-[#4A4741]">
                <span>Shipping</span>
                <span>{shippingFee === 0 ? 'Complimentary' : `₹${shippingFee}`}</span>
              </div>
              <div className="flex justify-between text-base font-medium text-[#141413] pt-4 mt-3 border-t border-[#E6E3DC]">
                <span>Total</span>
                <span>₹{finalTotal.toLocaleString('en-IN')}</span>
              </div>
            </div>
          </aside>
        </div>
      ) : (
        confirmedOrder && (
          <div className="border border-[#E6E3DC] bg-white px-8 py-12 text-center max-w-[580px] mx-auto space-y-5">
            <div className="w-12 h-12 mx-auto bg-[#141413] text-[#FAFAF8] flex items-center justify-center">
              <Check className="w-5 h-5" />
            </div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F] tabular-nums">
              Order Confirmed · {confirmedOrder.orderId}
            </p>
            <h2 className="maison-serif text-4xl font-normal text-[#141413]">Thank You</h2>
            <p className="text-xs text-[#66635C] tabular-nums">{confirmedOrder.orderDate}</p>
            <div className="text-left border-t border-[#E6E3DC] pt-5 space-y-1.5 text-xs sm:text-[13px]">
              <p className="font-medium text-[#141413]">{confirmedOrder.shippingAddress.fullName}</p>
              <p className="text-[#66635C]">
                {confirmedOrder.shippingAddress.address}, {confirmedOrder.shippingAddress.city},{' '}
                {confirmedOrder.shippingAddress.state} — {confirmedOrder.shippingAddress.pincode}
              </p>
              <p className="text-[#66635C]">
                {confirmedOrder.carrier} · {confirmedOrder.dispatchHub}
              </p>
              <div className="flex justify-between pt-4 mt-3 border-t border-[#E6E3DC] font-medium text-base text-[#141413] tabular-nums">
                <span>Total Paid</span>
                <span>₹{confirmedOrder.total.toLocaleString('en-IN')}</span>
              </div>
            </div>
            <div className="flex flex-col sm:flex-row gap-3 pt-3 justify-center">
              <button
                type="button"
                onClick={onDownloadInvoice}
                className="h-11 px-6 border border-[#141413] text-xs font-medium tracking-[0.06em] inline-flex items-center justify-center gap-2 hover:bg-[#F3F2EE] cursor-pointer"
              >
                <Download className="w-4 h-4" />
                <span>Download Receipt</span>
              </button>
              <button
                type="button"
                onClick={onBackToShop}
                className="h-11 px-7 bg-[#141413] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] hover:bg-[#2C2B28] transition-colors cursor-pointer"
              >
                Continue Shopping
              </button>
            </div>
          </div>
        )
      )}
    </main>
  );
};
