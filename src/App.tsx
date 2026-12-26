import React, { useState, useEffect, useMemo } from 'react';
import { products } from './data/products';
import { Product, CartItem, SortOption, ShippingAddress, PlacedOrder, AuthUser } from './types';
import { fetchProducts, createOrder, registerClubMember, clearAuthToken } from './services/api';
import { PartnerHubApp } from './components/partner/PartnerHubApp';
import { XapicProductModal } from './components/XapicProductModal';
import { XapicOffersBanners } from './components/XapicOffersBanners';
import { XapicTrendingEditorial } from './components/XapicTrendingEditorial';
import { XapicAtelierLookbook } from './components/XapicAtelierLookbook';
import { XapicBagCheckoutPage } from './components/XapicBagCheckoutPage';
import { XapicClubModal } from './components/XapicClubModal';
import { XapicPincodeModal } from './components/XapicPincodeModal';
import { AuthModal } from './components/auth/AuthModal';
import { AdminRestrictedModal } from './components/auth/AdminRestrictedModal';
import { SUBCATEGORIES_BY_GENDER, getProductSubcategory } from './data/categories';
import {
  X,
  Heart,
  User,
  ShoppingBag,
  ChevronLeft,
  ChevronRight,
  ChevronDown,
  ChevronUp,
  Menu,
  SlidersHorizontal,
} from 'lucide-react';
import ntwBlackShortsImg from './assets/images/ntw_model_black_shorts_1798286937347.jpg';
import ntwMaroonShortsImg from './assets/images/ntw_model_maroon_shorts_1798286941242.jpg';
import ntwNavyShortsImg from './assets/images/ntw_model_navy_shorts_1798286947713.jpg';
import ntwPinkShortsImg from './assets/images/ntw_model_pink_shorts_1798286940234.jpg';
import xapicFooterCollageImg from './assets/images/xapic_footer_collage_1798287969381.jpg';

const NEW_THIS_WEEK_MODEL_IMAGES: Record<string, string> = {
  'g-sh-black': ntwBlackShortsImg,
  'g-sh-maroon': ntwMaroonShortsImg,
  'g-sh-navy': ntwNavyShortsImg,
  'g-sh-pink': ntwPinkShortsImg,
};

const formatSize = (sz: string) => sz.replace(/(\d+)\s*-\s*(\d+)/g, '$1–$2');

export default function App() {
  // App Mode: 'partner' (Studio Admin / Partner Hub) or 'store' (Customer Storefront)
  const [appMode, setAppMode] = useState<'partner' | 'store'>('store');

  // Catalog Products (Synchronized with Backend API)
  const [productList, setProductList] = useState<Product[]>(products);

  useEffect(() => {
    fetchProducts()
      .then((liveProducts) => {
        if (liveProducts && liveProducts.length > 0) {
          setProductList(liveProducts);
        }
      })
      .catch(console.warn);
  }, []);

  // Navigation & Filtering
  const [activeCategory, setActiveCategory] = useState<'all' | 'boys' | 'girls'>('all');
  const [activeSubcategory, setActiveSubcategory] = useState<string>('all');
  const [activeSize, setActiveSize] = useState<string>('');
  const [activeColor, setActiveColor] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentSort, setCurrentSort] = useState<SortOption>('featured');
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const [isExpandedGrid, setIsExpandedGrid] = useState(false);
  const [weekOffset, setWeekOffset] = useState(0);

  // Cart & Wishlist
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const saved = localStorage.getItem('xapic_editorial_cart');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('xapic_editorial_wishlist');
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  // Coupons
  const [couponCode, setCouponCode] = useState<string>('');
  const [discountRate, setDiscountRate] = useState<number>(0);
  const [couponInput, setCouponInput] = useState<string>('');

  // Full-page Store Views & Modals
  const [storeView, setStoreView] = useState<'home' | 'bag' | 'checkout'>('home');
  const [bagInitialTab, setBagInitialTab] = useState<'bag' | 'favourites'>('bag');
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [checkoutStep, setCheckoutStep] = useState<1 | 2 | 3>(1);
  const [isProcessingPayment, setIsProcessingPayment] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isScrolledPastHero, setIsScrolledPastHero] = useState(false);
  const [activeNavKey, setActiveNavKey] = useState<string>('home');
  const [openDropdown, setOpenDropdown] = useState<string | null>(null);
  const [activeChapter, setActiveChapter] = useState<0 | 1 | 2>(0);
  const [useLightDots, setUseLightDots] = useState(true);
  const [heroSlideTheme, setHeroSlideTheme] = useState<'dark' | 'light'>('dark');

  useEffect(() => {
    const onScroll = () => {
      const heroThreshold = Math.max(120, window.innerHeight * 0.78);
      const scrollY = window.scrollY;
      setIsScrolledPastHero(scrollY > heroThreshold);

      const trendingEl = document.getElementById('trendingEditorial');
      const catalogEl = document.getElementById('newThisWeek') || document.getElementById('catalogSection');
      const footerEl = document.querySelector('footer');
      const midY = scrollY + window.innerHeight * 0.45;

      const trendingTop = trendingEl ? trendingEl.offsetTop : window.innerHeight;
      const catalogTop = catalogEl ? catalogEl.offsetTop : window.innerHeight * 2.4;

      if (midY < trendingTop) {
        setActiveChapter(0);
      } else if (midY < catalogTop) {
        setActiveChapter(1);
      } else {
        setActiveChapter(2);
      }

      const inHero = midY < trendingTop;
      const inFooter = footerEl ? midY >= footerEl.offsetTop : false;
      setUseLightDots((inHero && heroSlideTheme === 'dark') || inFooter);
    };

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpenDropdown(null);
      }
    };

    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [storeView, heroSlideTheme]);

  // Location & Club Membership States
  const [isClubModalOpen, setIsClubModalOpen] = useState(false);
  const [isPincodeModalOpen, setIsPincodeModalOpen] = useState(false);
  const [userLocation, setUserLocation] = useState({ city: 'Chennai', pincode: '600001' });
  const [isClubMember, setIsClubMember] = useState(false);

  const activateClubMembership = () => {
    setIsClubMember(true);
    setCouponCode('DWL40');
    setDiscountRate(0.15);
    registerClubMember(currentUser?.phoneNumber || '+919876543210', currentUser?.name || 'Club VIP');
    showToast('XAPIC Club privilege activated — 15% savings applied.');
  };

  // Customer Details for Checkout
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress>({
    fullName: 'Kavitha Raman',
    phone: '+91 98401 23456',
    address: 'Flat 4B, Harmony Palms, Race Course Road',
    city: 'Coimbatore',
    state: 'Tamil Nadu',
    pincode: '641018',
  });

  // User Authentication State
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(() => {
    try {
      const saved = localStorage.getItem('xapic_auth_user');
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  const [authInitialAdminHint, setAuthInitialAdminHint] = useState(false);
  const [isAdminRestrictedOpen, setIsAdminRestrictedOpen] = useState(false);

  useEffect(() => {
    try {
      if (currentUser) {
        localStorage.setItem('xapic_auth_user', JSON.stringify(currentUser));
      } else {
        localStorage.removeItem('xapic_auth_user');
      }
    } catch (e) {
      console.error(e);
    }
  }, [currentUser]);

  const handleAccessAdminPortal = () => {
    if (currentUser && currentUser.role === 'admin') {
      setAppMode('partner');
    } else if (currentUser && currentUser.role === 'user') {
      setIsAdminRestrictedOpen(true);
    } else {
      setAuthInitialAdminHint(true);
      setIsAuthModalOpen(true);
    }
  };

  const handleLoginSuccess = (user: AuthUser, redirectAdmin: boolean) => {
    setCurrentUser(user);
    setIsAuthModalOpen(false);

    if (user.phoneNumber) {
      setShippingAddress((prev) => ({
        ...prev,
        phone: `+91 ${user.phoneNumber}`,
      }));
    }

    if (redirectAdmin || user.role === 'admin') {
      setAppMode('partner');
      showToast('Welcome, Admin. Opening XAPIC Studio Operations.');
    } else {
      setAppMode('store');
      showToast(`Signed in as @${user.username}.`);
    }
  };

  const handleLogout = () => {
    clearAuthToken();
    setCurrentUser(null);
    setAppMode('store');
    showToast('Signed out of XAPIC session.');
  };

  const [paymentMethod, setPaymentMethod] = useState<'upi' | 'card' | 'cod'>('upi');
  const [confirmedOrder, setConfirmedOrder] = useState<PlacedOrder | null>(null);

  // Toast System
  const [toast, setToast] = useState<{ message: string; isSuccess: boolean } | null>(null);

  const showToast = (message: string, isSuccess = true) => {
    setToast({ message, isSuccess });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  useEffect(() => {
    try {
      localStorage.setItem('xapic_editorial_cart', JSON.stringify(cart));
    } catch (e) {
      console.error(e);
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem('xapic_editorial_wishlist', JSON.stringify(wishlist));
    } catch (e) {
      console.error(e);
    }
  }, [wishlist]);

  useEffect(() => {
    if (isMobileMenuOpen || Boolean(quickViewProduct)) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isMobileMenuOpen, quickViewProduct]);

  const openBagPage = (tab: 'bag' | 'favourites' = 'bag') => {
    setQuickViewProduct(null);
    setBagInitialTab(tab);
    setStoreView('bag');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Cart Operations
  const quickAddToCart = (
    productId: string,
    chosenSize: string,
    color?: string,
    openBag = false
  ) => {
    const product =
      productList.find((p) => p.id === productId) || products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === productId && i.size === chosenSize && (!color || i.color === color)
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          size: chosenSize,
          qty: 1,
          color,
        },
      ];
    });

    showToast(`Added ${product.title} (${formatSize(chosenSize)}) to bag`);
    if (openBag) {
      setQuickViewProduct(null);
      setBagInitialTab('bag');
      setStoreView('bag');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const buyNow = (productId: string, chosenSize: string, color?: string) => {
    const product =
      productList.find((p) => p.id === productId) || products.find((p) => p.id === productId);
    if (!product) return;

    setCart((prev) => {
      const idx = prev.findIndex(
        (i) => i.id === productId && i.size === chosenSize && (!color || i.color === color)
      );
      if (idx > -1) {
        const next = [...prev];
        next[idx] = { ...next[idx], qty: next[idx].qty + 1 };
        return next;
      }
      return [
        ...prev,
        {
          id: product.id,
          title: product.title,
          price: product.price,
          image: product.image,
          size: chosenSize,
          qty: 1,
          color,
        },
      ];
    });

    setQuickViewProduct(null);
    setCheckoutStep(1);
    setStoreView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const changeQuantity = (index: number, delta: number) => {
    setCart((prev) => {
      const next = [...prev];
      if (next[index]) {
        const newQty = next[index].qty + delta;
        if (newQty <= 0) {
          next.splice(index, 1);
        } else {
          next[index] = { ...next[index], qty: newQty };
        }
      }
      return next;
    });
  };

  const removeCartItem = (index: number) => {
    setCart((prev) => {
      const next = [...prev];
      next.splice(index, 1);
      return next;
    });
    showToast('Item removed from bag');
  };

  // Wishlist
  const toggleWishlist = (productId: string) => {
    setWishlist((prev) => {
      if (prev.includes(productId)) {
        showToast('Removed from favourites');
        return prev.filter((id) => id !== productId);
      }
      showToast('Saved to favourites');
      return [...prev, productId];
    });
  };

  const openQuickView = (product: Product) => setQuickViewProduct(product);
  const closeQuickView = () => setQuickViewProduct(null);

  // Coupon
  const applyCoupon = (codeOverride?: string) => {
    const rawCode = typeof codeOverride === 'string' ? codeOverride : couponInput;
    const code = rawCode.trim().toUpperCase();
    if (typeof codeOverride === 'string') setCouponInput(code);

    if (code === 'DWL40') {
      setDiscountRate(0.15);
      setCouponCode('DWL40');
      showToast('Coupon applied: 15% savings added.');
    } else if (code === 'XAPIC10') {
      setDiscountRate(0.1);
      setCouponCode('XAPIC10');
      showToast('Coupon applied: 10% savings added.');
    } else if (code === 'XAPIC100') {
      setDiscountRate(0.12);
      setCouponCode('XAPIC100');
      showToast('Coupon applied: 12% savings added.');
    } else {
      showToast("Invalid coupon. Try 'DWL40' or 'XAPIC10'", false);
    }
  };

  const removeCoupon = () => {
    setDiscountRate(0);
    setCouponCode('');
    setCouponInput('');
    showToast('Coupon removed.');
  };

  // Price Calculations
  const cartItemCount = cart.reduce((sum, item) => sum + item.qty, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);
  const discountAmount = Math.round(subtotal * discountRate);
  const shippingFee = subtotal >= 999 || subtotal === 0 ? 0 : 99;
  const finalTotal = Math.max(0, subtotal - discountAmount + shippingFee);
  const shippingProgressPct = Math.min(100, Math.round((subtotal / 999) * 100));

  // Active storefront products
  const activeProducts = useMemo(() => {
    return (productList.length > 0 ? productList : products).filter((p) => {
      return !(
        p.status === 'disabled' ||
        p.status === 'draft' ||
        p.status === 'archived' ||
        (p as { isActive?: boolean }).isActive === false
      );
    });
  }, [productList]);

  // Unique colors across active products for the couture color filter
  const availableColors = useMemo(() => {
    const seen = new Map<string, string>();
    for (const p of activeProducts) {
      for (const c of p.colors || []) {
        if (!seen.has(c.name)) {
          seen.set(c.name, c.hex);
        }
      }
    }
    return Array.from(seen.entries()).slice(0, 12);
  }, [activeProducts]);

  // Filtered & Sorted Catalog
  const filteredProducts = useMemo(() => {
    const result = activeProducts.filter((p) => {
      const matchesCategory = activeCategory === 'all' || p.category === activeCategory;
      const pSubcat = getProductSubcategory(p);
      const matchesSubcategory = activeSubcategory === 'all' || pSubcat === activeSubcategory;
      const matchesSize = !activeSize || p.sizes.includes(activeSize);
      const matchesColor =
        !activeColor ||
        (p.colors || []).some((c) => c.name.toLowerCase() === activeColor.toLowerCase());
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.tag.toLowerCase().includes(q) ||
        p.genderLabel.toLowerCase().includes(q);

      return matchesCategory && matchesSubcategory && matchesSize && matchesColor && matchesSearch;
    });

    if (currentSort === 'price-asc') {
      result.sort((a, b) => a.price - b.price);
    } else if (currentSort === 'price-desc') {
      result.sort((a, b) => b.price - a.price);
    } else if (currentSort === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    }

    return result;
  }, [activeProducts, activeCategory, activeSubcategory, activeSize, activeColor, searchQuery, currentSort]);

  // New This Week 4-card carousel slice (using Lookbook-model dressed studio portraits for the 4 featured /public shorts)
  const weekSlice = useMemo(() => {
    if (activeProducts.length === 0) return [];
    const count = Math.min(4, activeProducts.length);
    const items: Product[] = [];
    for (let i = 0; i < count; i++) {
      const base = activeProducts[(weekOffset + i) % activeProducts.length];
      const modelEditorialImg = NEW_THIS_WEEK_MODEL_IMAGES[base.id];
      if (modelEditorialImg) {
        const existingGallery = base.images && base.images.length > 0 ? base.images : [base.image];
        items.push({
          ...base,
          image: modelEditorialImg,
          images: [modelEditorialImg, ...existingGallery.filter((u) => u !== modelEditorialImg)],
        });
      } else {
        items.push(base);
      }
    }
    return items;
  }, [activeProducts, weekOffset]);

  // Checkout Operations
  const openCheckout = () => {
    if (cart.length === 0) {
      showToast('Your bag is empty. Add items first.', false);
      return;
    }
    setCheckoutStep(1);
    setStoreView('checkout');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const processSimulatedPayment = () => {
    setIsProcessingPayment(true);
    setTimeout(() => {
      setIsProcessingPayment(false);
      const mockId = 'XAP-' + Math.floor(10000 + Math.random() * 90000);
      const newOrder: PlacedOrder = {
        orderId: mockId,
        items: [...cart],
        shippingAddress,
        paymentMethod,
        subtotal,
        discount: discountAmount,
        shippingFee,
        total: finalTotal,
        orderDate: new Date().toLocaleDateString('en-IN', {
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        carrier: 'BlueDart Express',
        dispatchHub: 'Kangeyam Road Hub, Tiruppur',
      };
      setConfirmedOrder(newOrder);
      setCheckoutStep(3);
      setCart([]);
      createOrder(newOrder).catch((err) => console.warn('Order sync notice:', err));
    }, 1400);
  };

  const downloadMockInvoice = () => {
    if (!confirmedOrder) return;
    showToast(`Preparing receipt for ${confirmedOrder.orderId}...`);
    setTimeout(() => {
      showToast('Receipt ready.');
      window.print();
    }, 1000);
  };

  const resetAllFilters = () => {
    setActiveCategory('all');
    setActiveSubcategory('all');
    setActiveSize('');
    setActiveColor('');
    setSearchQuery('');
    setCurrentSort('featured');
  };

  const scrollToTarget = (id: string) => {
    if (storeView !== 'home') {
      setStoreView('home');
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
      }, 60);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const scrollToCatalog = () => scrollToTarget('catalogSection');

  const handleSelectEdit = (cat: 'all' | 'boys' | 'girls', sub = 'all') => {
    setActiveCategory(cat);
    setActiveSubcategory(sub);
    scrollToCatalog();
  };

  if (appMode === 'partner') {
    return (
      <PartnerHubApp
        onSwitchToStore={() => setAppMode('store')}
        currentUser={currentUser}
        onLogout={handleLogout}
        onProductSaved={(savedProduct) => {
          setProductList((prev) => {
            const idx = prev.findIndex((p) => p.id === savedProduct.id);
            if (idx > -1) {
              const updated = [...prev];
              updated[idx] = savedProduct;
              return updated;
            }
            return [savedProduct, ...prev];
          });
        }}
      />
    );
  }

  const hasActiveFilters =
    activeCategory !== 'all' ||
    activeSubcategory !== 'all' ||
    Boolean(activeSize) ||
    Boolean(activeColor) ||
    Boolean(searchQuery.trim());

  const visibleCollections =
    isExpandedGrid || hasActiveFilters ? filteredProducts : filteredProducts.slice(0, 6);

  const recommendedProducts = activeProducts.filter(
    (p) => !cart.some((c) => c.id === p.id)
  );

  const favouriteProducts = activeProducts.filter((p) => wishlist.includes(p.id));

  // Couture Editorial Lookbook Card Renderer (Romona Keveža Proportions)
  const renderCoutureProductCard = (item: Product) => {
    const firstColor = item.colors?.[0];
    const extraColors =
      item.colors && item.colors.length > 1 ? `+${item.colors.length - 1} shades` : '';
    const isFav = wishlist.includes(item.id);
    const primaryFailed = Boolean(failedImages[item.id]);

    return (
      <article
        key={item.id}
        onClick={() => openQuickView(item)}
        className="group flex flex-col cursor-pointer min-w-0"
      >
        <div className="relative bg-[#F3F2EE] aspect-[3/4] overflow-hidden mb-4">
          {primaryFailed ? (
            <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#EDEAE2]">
              <span className="maison-serif text-xl tracking-[0.16em] text-[#141413]">
                XAPIC
              </span>
              <span className="text-xs text-[#66635C] mt-2 line-clamp-2">{item.title}</span>
            </div>
          ) : (
            <img
              src={item.image}
              alt={item.title}
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
              onError={() => setFailedImages((prev) => ({ ...prev, [item.id]: true }))}
            />
          )}

          {/* Top-right Minimalist Heart Save Button */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(item.id);
            }}
            aria-label={isFav ? 'Remove from favourites' : 'Save to favourites'}
            className={`absolute top-3.5 right-3.5 w-9 h-9 backdrop-blur-sm flex items-center justify-center transition-all cursor-pointer ${
              isFav
                ? 'bg-[#141413] text-[#FAFAF8] opacity-100'
                : 'bg-[#FAFAF8]/85 text-[#141413] hover:bg-[#FAFAF8] opacity-90 sm:opacity-0 sm:group-hover:opacity-100'
            }`}
          >
            <Heart
              className={`w-4 h-4 stroke-[1.5] ${isFav ? 'fill-current' : ''}`}
            />
          </button>

          {/* Subtle Editorial Quick-Add Bar on Hover */}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              quickAddToCart(item.id, item.sizes[0] || '4-5Y', firstColor?.name);
            }}
            aria-label={`Quick add ${item.title}`}
            title={`Quick add (${formatSize(item.sizes[0] || '4-5Y')})`}
            className="absolute inset-x-3 bottom-3 h-10 bg-[#FAFAF8]/92 hover:bg-[#141413] text-[#141413] hover:text-[#FAFAF8] text-[11px] font-medium tracking-[0.08em] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-200 cursor-pointer"
          >
            Quick Add · {formatSize(item.sizes[0] || '4-5Y')}
          </button>
        </div>

        {/* Clean Unboxed Metadata */}
        <div className="flex items-center gap-2 text-xs text-[#66635C] mb-1 truncate">
          <span className="truncate">{item.genderLabel}</span>
          {firstColor && (
            <>
              <span aria-hidden="true">·</span>
              <span className="inline-flex items-center gap-1.5 shrink-0">
                <span
                  className="w-2.5 h-2.5 rounded-full border border-[#CFCAC0] inline-block"
                  style={{ backgroundColor: firstColor.hex }}
                  title={firstColor.name}
                />
                <span className="truncate max-w-[90px]">{firstColor.name}</span>
              </span>
            </>
          )}
          {extraColors && (
            <span className="text-[11px] text-[#9A7B4F] tabular-nums shrink-0">
              {extraColors}
            </span>
          )}
        </div>

        {/* Serif Garment Title & Tabular Price */}
        <div className="flex items-baseline justify-between gap-3">
          <h3 className="maison-serif text-lg sm:text-[21px] font-normal text-[#141413] leading-snug truncate group-hover:text-[#9A7B4F] transition-colors">
            {item.title}
          </h3>
          <span className="text-[13px] font-medium text-[#141413] whitespace-nowrap tabular-nums shrink-0">
            ₹{item.price.toLocaleString('en-IN')}
          </span>
        </div>
      </article>
    );
  };

  const isOverlayHeader =
    storeView === 'home' && !isScrolledPastHero && heroSlideTheme === 'dark';

  const navDropdownMenus: Record<
    string,
    Array<{ label: string; onClick: () => void }>
  > = {
    collections: [
      {
        label: 'NEW 2026',
        onClick: () => {
          setActiveNavKey('collections');
          scrollToTarget('newThisWeek');
        },
      },
      {
        label: 'TRENDING LOOKBOOK',
        onClick: () => {
          setActiveNavKey('trending');
          scrollToTarget('trendingEditorial');
        },
      },
      {
        label: 'ALL EDITIONS',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'all');
        },
      },
      {
        label: 'BOYS COLLECTION',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'all');
        },
      },
      {
        label: 'GIRLS COLLECTION',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'all');
        },
      },
      {
        label: 'T-SHIRTS & TOPS',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'tshirts');
        },
      },
      {
        label: 'SHORTS & PLAYWEAR',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'shorts');
        },
      },
      {
        label: 'SPORT BRACERS',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'sportswear');
        },
      },
      {
        label: 'TROUSERS & CHINOS',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'trousers');
        },
      },
      {
        label: 'DRESSES & GOWNS',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'dresses');
        },
      },
      {
        label: 'HOODIES',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'hoodies');
        },
      },
      {
        label: 'ETHNIC & FESTIVE',
        onClick: () => {
          setActiveNavKey('collections');
          handleSelectEdit('all', 'ethnic');
        },
      },
    ],
    boys: [
      {
        label: 'ALL BOYS',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'all');
        },
      },
      {
        label: 'T-SHIRTS & POLOS',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'tshirts');
        },
      },
      {
        label: 'COTTON SHORTS',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'shorts');
        },
      },
      {
        label: 'TROUSERS & CHINOS',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'trousers');
        },
      },
      {
        label: 'SWEATSHIRTS',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'hoodies');
        },
      },
      {
        label: 'SPORTSWEAR',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'sportswear');
        },
      },
      {
        label: 'KURTA & FESTIVE',
        onClick: () => {
          setActiveNavKey('boys');
          handleSelectEdit('boys', 'ethnic');
        },
      },
    ],
    girls: [
      {
        label: 'ALL GIRLS',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'all');
        },
      },
      {
        label: 'SHORTS & CULOTTES',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'shorts');
        },
      },
      {
        label: 'T-SHIRTS & TOPS',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'tshirts');
        },
      },
      {
        label: 'SPORT BRACERS',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'sportswear');
        },
      },
      {
        label: 'DRESSES & FROCKS',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'dresses');
        },
      },
      {
        label: 'TROUSERS & OVERALLS',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'trousers');
        },
      },
      {
        label: 'SKIRTS & PINAFORES',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'skirts');
        },
      },
      {
        label: 'ANARKALI & FESTIVE',
        onClick: () => {
          setActiveNavKey('girls');
          handleSelectEdit('girls', 'ethnic');
        },
      },
    ],
    brand: [
      {
        label: 'TRENDING EDITORIAL',
        onClick: () => {
          setActiveNavKey('trending');
          scrollToTarget('trendingEditorial');
        },
      },
      {
        label: 'LOOKBOOK GALLERY',
        onClick: () => {
          setActiveNavKey('trending');
          scrollToTarget('editorialLookbookGallery');
        },
      },
      {
        label: 'TIRUPPUR ATELIER',
        onClick: () => {
          setActiveNavKey('brand');
          scrollToTarget('approach');
        },
      },
      {
        label: 'XAPIC CLUB 15% OFF',
        onClick: () => setIsClubModalOpen(true),
      },
      {
        label: `DELIVERY PIN (${userLocation.pincode})`,
        onClick: () => setIsPincodeModalOpen(true),
      },
      {
        label: 'STUDIO ADMIN',
        onClick: () => handleAccessAdminPortal(),
      },
    ],
  };

  return (
    <div className="bg-[#FAFAF8] text-[#141413] font-sans antialiased selection:bg-[#141413] selection:text-[#FAFAF8] flex flex-col min-h-screen">
      {/* =====================================================================
          1. EXACT ROMONA KEVEŽA HEADER (Transparent Over Hero → Solid #000000 Scrolled)
             + JET-BLACK VERTICAL DROPDOWN MENUS WITH UPWARD CARET
          ===================================================================== */}
      <header
        onMouseLeave={() => setOpenDropdown(null)}
        className={`fixed top-0 left-0 right-0 z-40 w-full transition-colors duration-300 ${
          isOverlayHeader
            ? 'bg-transparent text-white border-b border-transparent'
            : 'bg-[#000000] text-white border-b border-white/10 shadow-[0_6px_28px_rgba(0,0,0,0.22)]'
        }`}
      >
        <div className="max-w-[1520px] mx-auto px-5 sm:px-8 lg:px-12 h-16 md:h-[74px] flex items-center justify-between gap-6">
          {/* Left: Wide-Tracked Luxury Serif Wordmark */}
          <button
            type="button"
            onClick={() => {
              setOpenDropdown(null);
              setStoreView('home');
              setActiveNavKey('home');
              setActiveCategory('all');
              setActiveSubcategory('all');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            aria-label="Xapic Kids Store Home"
            className={`maison-serif text-[20px] sm:text-[23px] font-normal tracking-[0.42em] uppercase whitespace-nowrap shrink-0 cursor-pointer text-white transition-opacity hover:opacity-85 ${
              isOverlayHeader ? 'drop-shadow-[0_1px_8px_rgba(0,0,0,0.45)]' : ''
            }`}
          >
            XAPIC
          </button>

          {/* Right: Delicate Wide-Tracked Uppercase Micro-Nav + Jet-Black Vertical Dropdowns */}
          <div className="flex items-center gap-5 lg:gap-7">
            <nav
              aria-label="Main Navigation"
              className="hidden lg:flex items-center gap-6 xl:gap-7 text-[10.5px] font-medium tracking-[0.2em] uppercase"
            >
              <button
                type="button"
                onMouseEnter={() => setOpenDropdown(null)}
                onClick={() => {
                  setOpenDropdown(null);
                  setStoreView('home');
                  setActiveNavKey('home');
                  setActiveCategory('all');
                  setActiveSubcategory('all');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  storeView === 'home' && activeNavKey === 'home'
                    ? 'text-[#E04F33]'
                    : 'text-white/95 hover:text-[#E04F33]'
                } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
              >
                Home
              </button>

              {/* Dropdown Trigger: Collections */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown('collections')}
                onMouseLeave={() => setOpenDropdown((cur) => (cur === 'collections' ? null : cur))}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === 'collections'}
                  onClick={() => {
                    setActiveNavKey('collections');
                    setOpenDropdown((cur) => (cur === 'collections' ? null : 'collections'));
                  }}
                  className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (storeView === 'home' && activeNavKey === 'collections') ||
                    openDropdown === 'collections'
                      ? 'text-[#E04F33]'
                      : 'text-white/95 hover:text-[#E04F33]'
                  } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
                >
                  Collections
                </button>

                {openDropdown === 'collections' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                    <div className="relative w-[208px] bg-[#000000] py-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.5)]">
                      <span
                        aria-hidden="true"
                        className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[7px] border-b-[#000000]"
                      />
                      {navDropdownMenus.collections.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            item.onClick();
                          }}
                          className="block w-full text-center px-4 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase text-white/95 hover:text-[#E04F33] transition-colors cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown Trigger: Boys */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown('boys')}
                onMouseLeave={() => setOpenDropdown((cur) => (cur === 'boys' ? null : cur))}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === 'boys'}
                  onClick={() => {
                    setActiveNavKey('boys');
                    handleSelectEdit('boys');
                    setOpenDropdown(null);
                  }}
                  className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (storeView === 'home' && activeNavKey === 'boys') ||
                    openDropdown === 'boys'
                      ? 'text-[#E04F33]'
                      : 'text-white/95 hover:text-[#E04F33]'
                  } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
                >
                  Boys
                </button>

                {openDropdown === 'boys' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                    <div className="relative w-[198px] bg-[#000000] py-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.5)]">
                      <span
                        aria-hidden="true"
                        className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[7px] border-b-[#000000]"
                      />
                      {navDropdownMenus.boys.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            item.onClick();
                          }}
                          className="block w-full text-center px-4 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase text-white/95 hover:text-[#E04F33] transition-colors cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Dropdown Trigger: Girls */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown('girls')}
                onMouseLeave={() => setOpenDropdown((cur) => (cur === 'girls' ? null : cur))}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === 'girls'}
                  onClick={() => {
                    setActiveNavKey('girls');
                    handleSelectEdit('girls');
                    setOpenDropdown(null);
                  }}
                  className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (storeView === 'home' && activeNavKey === 'girls') ||
                    openDropdown === 'girls'
                      ? 'text-[#E04F33]'
                      : 'text-white/95 hover:text-[#E04F33]'
                  } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
                >
                  Girls
                </button>

                {openDropdown === 'girls' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                    <div className="relative w-[206px] bg-[#000000] py-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.5)]">
                      <span
                        aria-hidden="true"
                        className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[7px] border-b-[#000000]"
                      />
                      {navDropdownMenus.girls.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            item.onClick();
                          }}
                          className="block w-full text-center px-4 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase text-white/95 hover:text-[#E04F33] transition-colors cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onMouseEnter={() => setOpenDropdown(null)}
                onClick={() => {
                  setOpenDropdown(null);
                  setActiveNavKey('trending');
                  scrollToTarget('trendingEditorial');
                }}
                className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  storeView === 'home' && activeNavKey === 'trending'
                    ? 'text-[#E04F33]'
                    : 'text-white/95 hover:text-[#E04F33]'
                } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
              >
                Trending
              </button>

              {/* Dropdown Trigger: The Brand */}
              <div
                className="relative"
                onMouseEnter={() => setOpenDropdown('brand')}
                onMouseLeave={() => setOpenDropdown((cur) => (cur === 'brand' ? null : cur))}
              >
                <button
                  type="button"
                  aria-expanded={openDropdown === 'brand'}
                  onClick={() => {
                    setActiveNavKey('brand');
                    scrollToTarget('approach');
                    setOpenDropdown(null);
                  }}
                  className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                    (storeView === 'home' && activeNavKey === 'brand') ||
                    openDropdown === 'brand'
                      ? 'text-[#E04F33]'
                      : 'text-white/95 hover:text-[#E04F33]'
                  } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
                >
                  The Brand
                </button>

                {openDropdown === 'brand' && (
                  <div className="absolute left-1/2 -translate-x-1/2 top-full pt-3 z-50">
                    <div className="relative w-[206px] bg-[#000000] py-3.5 shadow-[0_22px_50px_rgba(0,0,0,0.5)]">
                      <span
                        aria-hidden="true"
                        className="absolute -top-[7px] left-1/2 -translate-x-1/2 w-0 h-0 border-l-[7px] border-l-transparent border-r-[7px] border-r-transparent border-b-[7px] border-b-[#000000]"
                      />
                      {navDropdownMenus.brand.map((item) => (
                        <button
                          key={item.label}
                          type="button"
                          onClick={() => {
                            setOpenDropdown(null);
                            item.onClick();
                          }}
                          className="block w-full text-center px-4 py-2.5 text-[10px] font-medium tracking-[0.2em] uppercase text-white/95 hover:text-[#E04F33] transition-colors cursor-pointer"
                        >
                          {item.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onMouseEnter={() => setOpenDropdown(null)}
                onClick={() => {
                  setOpenDropdown(null);
                  setIsClubModalOpen(true);
                }}
                className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer text-white/95 hover:text-[#E04F33] ${
                  isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''
                }`}
              >
                Club
              </button>

              <button
                type="button"
                onMouseEnter={() => setOpenDropdown(null)}
                onClick={() => {
                  setOpenDropdown(null);
                  openBagPage('bag');
                }}
                aria-label="Shopping Bag"
                className={`py-2 whitespace-nowrap shrink-0 transition-colors cursor-pointer tabular-nums ${
                  storeView === 'bag' || storeView === 'checkout'
                    ? 'text-[#E04F33]'
                    : 'text-white/95 hover:text-[#E04F33]'
                } ${isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''}`}
              >
                Bag ({cartItemCount})
              </button>
            </nav>

            {/* Compact Client Icons & Menu Drawer Trigger */}
            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={() => openBagPage('favourites')}
                aria-label="Favourites"
                title="Favourites"
                className={`hidden sm:inline-flex items-center justify-center w-9 h-9 transition-colors relative cursor-pointer text-white/95 hover:text-[#E04F33] ${
                  isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''
                }`}
              >
                <Heart className="w-[16px] h-[16px] stroke-[1.5]" />
                {wishlist.length > 0 && (
                  <span className="absolute top-1 right-0.5 text-[9.5px] font-semibold text-[#E04F33] tabular-nums">
                    {wishlist.length}
                  </span>
                )}
              </button>

              <button
                type="button"
                onClick={() => {
                  if (currentUser?.isLoggedIn) {
                    handleLogout();
                  } else {
                    setAuthInitialAdminHint(false);
                    setIsAuthModalOpen(true);
                  }
                }}
                aria-label={currentUser?.isLoggedIn ? 'Sign out' : 'Account'}
                title={
                  currentUser?.isLoggedIn
                    ? `Signed in as @${currentUser.username} (Click to sign out)`
                    : 'Account / Sign In'
                }
                className={`hidden sm:inline-flex items-center justify-center w-9 h-9 transition-colors cursor-pointer text-white/95 hover:text-[#E04F33] ${
                  isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''
                }`}
              >
                <User className="w-[16px] h-[16px] stroke-[1.5]" />
              </button>

              <button
                type="button"
                onClick={() => openBagPage('bag')}
                aria-label="Shopping Bag"
                className={`lg:hidden inline-flex items-center gap-1.5 px-2.5 h-9 text-[11px] font-medium tracking-[0.14em] uppercase transition-colors cursor-pointer tabular-nums text-white ${
                  isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''
                }`}
              >
                <ShoppingBag className="w-4 h-4 stroke-[1.5]" />
                <span>({cartItemCount})</span>
              </button>

              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(true)}
                aria-label="Open menu"
                className={`w-9 h-9 inline-flex items-center justify-center transition-colors cursor-pointer text-white/95 hover:text-[#E04F33] ${
                  isOverlayHeader ? 'drop-shadow-[0_1px_6px_rgba(0,0,0,0.45)]' : ''
                }`}
              >
                <Menu className="w-[18px] h-[18px] stroke-[1.5]" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* =====================================================================
          1A. FIXED RIGHT-EDGE VERTICAL 3-DOT CHAPTER NAVIGATOR
              (Exact Romona Keveža Style: White Over Hero/Dark → Black Over White)
          ===================================================================== */}
      {storeView === 'home' && (
        <nav
          aria-label="Page sections"
          className="fixed right-4 sm:right-6 top-1/2 -translate-y-1/2 z-30 flex flex-col items-center gap-3.5"
        >
          {(
            [
              {
                index: 0 as const,
                label: 'Campaign Hero',
                action: () => window.scrollTo({ top: 0, behavior: 'smooth' }),
              },
              {
                index: 1 as const,
                label: 'Trending & Lookbook Gallery',
                action: () => scrollToTarget('trendingEditorial'),
              },
              {
                index: 2 as const,
                label: 'Xapic Collections',
                action: () => scrollToTarget('newThisWeek'),
              },
            ]
          ).map((dot) => {
            const isActive = activeChapter === dot.index;
            return (
              <button
                key={dot.label}
                type="button"
                onClick={dot.action}
                aria-label={`Jump to ${dot.label}`}
                title={dot.label}
                className="w-6 h-6 flex items-center justify-center cursor-pointer group"
              >
                <span
                  className={`block rounded-full transition-all duration-300 ${
                    isActive
                      ? useLightDots
                        ? 'w-[10px] h-[10px] border-[1.75px] border-white bg-transparent shadow-[0_0_8px_rgba(0,0,0,0.4)]'
                        : 'w-[10px] h-[10px] border-[1.75px] border-[#141413] bg-transparent'
                      : useLightDots
                        ? 'w-[6.5px] h-[6.5px] bg-white/85 group-hover:bg-white shadow-[0_0_6px_rgba(0,0,0,0.35)]'
                        : 'w-[6.5px] h-[6.5px] bg-[#141413]/85 group-hover:bg-[#141413]'
                  }`}
                />
              </button>
            );
          })}
        </nav>
      )}

      {/* =====================================================================
          1B. LEFT-SLIDING COUTURE NAVIGATION DRAWER
          ===================================================================== */}
      <div
        className={`fixed inset-0 z-50 transition-opacity duration-200 ${
          isMobileMenuOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'
        }`}
      >
        <div
          className="fixed inset-0 drawer-backdrop"
          onClick={() => setIsMobileMenuOpen(false)}
        />
        <aside
          aria-label="Site navigation"
          className={`fixed top-0 left-0 bottom-0 w-[330px] max-w-[86vw] bg-[#FAFAF8] border-r border-[#E6E3DC] px-7 py-7 flex flex-col justify-between overflow-y-auto transform transition-transform duration-300 ease-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          }`}
        >
          <div>
            <div className="flex items-center justify-between pb-6 mb-7 border-b border-[#E6E3DC]">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setStoreView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="maison-serif text-2xl font-medium tracking-[0.2em] text-[#141413] cursor-pointer"
              >
                XAPIC
              </button>
              <button
                type="button"
                onClick={() => setIsMobileMenuOpen(false)}
                aria-label="Close menu"
                className="w-9 h-9 border border-[#E6E3DC] hover:border-[#141413] flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4 stroke-[1.5]" />
              </button>
            </div>

            <nav className="flex flex-col">
              {[
                {
                  label: 'Home',
                  action: () => {
                    setStoreView('home');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  },
                },
                { label: 'Trending & Lookbook', action: () => scrollToTarget('trendingEditorial') },
                { label: 'Collections', action: () => scrollToCatalog() },
                { label: 'New Arrivals', action: () => scrollToTarget('newThisWeek') },
                { label: 'The Atelier', action: () => scrollToTarget('approach') },
                { label: 'Shopping Bag', action: () => openBagPage('bag') },
                { label: 'Favourites', action: () => openBagPage('favourites') },
              ].map((link) => (
                <button
                  key={link.label}
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    link.action();
                  }}
                  className="maison-serif text-2xl font-normal text-[#141413] flex items-center justify-between py-3 border-b border-[#E6E3DC] hover:text-[#9A7B4F] transition-colors cursor-pointer"
                >
                  <span>{link.label}</span>
                  <ChevronRight className="w-4 h-4 text-[#9A7B4F] stroke-[1.5]" />
                </button>
              ))}
            </nav>

            <div className="mt-7 flex flex-col gap-3 text-xs tracking-[0.06em] text-[#66635C]">
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleSelectEdit('boys');
                }}
                className="text-left hover:text-[#141413] transition-colors cursor-pointer"
              >
                Boys Edition
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  handleSelectEdit('girls');
                }}
                className="text-left hover:text-[#141413] transition-colors cursor-pointer"
              >
                Girls Edition
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsClubModalOpen(true);
                }}
                className="text-left hover:text-[#141413] transition-colors cursor-pointer"
              >
                XAPIC Club Privilege {isClubMember ? '(Active)' : '(15% Off)'}
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setIsPincodeModalOpen(true);
                }}
                className="text-left hover:text-[#141413] transition-colors cursor-pointer tabular-nums"
              >
                Delivery PIN ({userLocation.pincode})
              </button>
            </div>
          </div>

          <div className="pt-6 mt-8 border-t border-[#E6E3DC] space-y-2.5">
            {currentUser?.isLoggedIn ? (
              <div className="flex items-center justify-between text-xs pb-1">
                <span className="font-medium text-[#141413]">@{currentUser.username}</span>
                <button
                  type="button"
                  onClick={() => {
                    setIsMobileMenuOpen(false);
                    handleLogout();
                  }}
                  className="underline text-[#9A7B4F] hover:text-[#141413] cursor-pointer"
                >
                  Sign Out
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setIsMobileMenuOpen(false);
                  setAuthInitialAdminHint(false);
                  setIsAuthModalOpen(true);
                }}
                className="w-full h-[42px] border border-[#141413] text-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
              >
                Account / Sign In
              </button>
            )}
            <button
              type="button"
              onClick={() => {
                setIsMobileMenuOpen(false);
                handleAccessAdminPortal();
              }}
              className="w-full h-[42px] bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
            >
              Studio Admin
            </button>
          </div>
        </aside>
      </div>

      {/* =====================================================================
          2. MAIN STOREFRONT OR BAG / CHECKOUT VIEWS
          ===================================================================== */}
      {storeView === 'bag' || storeView === 'checkout' ? (
        <div className="pt-16 md:pt-[76px] flex-1 flex flex-col">
        <XapicBagCheckoutPage
          mode={storeView}
          initialBagTab={bagInitialTab}
          cart={cart}
          favouriteProducts={favouriteProducts}
          allProducts={activeProducts}
          subtotal={subtotal}
          discountAmount={discountAmount}
          discountRate={discountRate}
          couponCode={couponCode}
          couponInput={couponInput}
          shippingFee={shippingFee}
          finalTotal={finalTotal}
          shippingProgressPct={shippingProgressPct}
          checkoutStep={checkoutStep}
          shippingAddress={shippingAddress}
          paymentMethod={paymentMethod}
          isProcessingPayment={isProcessingPayment}
          confirmedOrder={confirmedOrder}
          recommendedProducts={recommendedProducts}
          onBackToShop={() => {
            setStoreView('home');
            window.scrollTo({ top: 0, behavior: 'smooth' });
          }}
          onGoToBag={() => openBagPage('bag')}
          onProceedToCheckout={openCheckout}
          onChangeQuantity={changeQuantity}
          onRemoveCartItem={removeCartItem}
          onToggleWishlist={toggleWishlist}
          onAddToCart={(productId, size, color) => quickAddToCart(productId, size, color, false)}
          onCouponInputChange={setCouponInput}
          onApplyCoupon={applyCoupon}
          onRemoveCoupon={removeCoupon}
          onSetCheckoutStep={setCheckoutStep}
          onUpdateShippingAddress={setShippingAddress}
          onSetPaymentMethod={setPaymentMethod}
          onProcessPayment={processSimulatedPayment}
          onDownloadInvoice={downloadMockInvoice}
          onOpenProduct={openQuickView}
        />
        </div>
      ) : (
        <main className="flex-1 w-full">
          {/* Full-Bleed Romona Keveža-Style Campaign Hero + Editorial Search Bar */}
          <XapicOffersBanners
            products={activeProducts}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onSearchSubmit={scrollToCatalog}
            onSelectCategory={(cat) => {
              setActiveCategory(cat);
              setActiveSubcategory('all');
            }}
            onSelectSubcategory={(sub) => setActiveSubcategory(sub)}
            onOpenProductModal={openQuickView}
            onGoToShop={scrollToCatalog}
            onSlideThemeChange={setHeroSlideTheme}
          />

          {/* ROMONA KEVEŽA-STYLE PURE WHITE "TRENDING" EDITORIAL + 21 LOCAL LOOKBOOK IMAGES */}
          <XapicTrendingEditorial
            onShopMatchingStyle={(cat, sub) => {
              setActiveNavKey(cat === 'all' ? 'collections' : cat);
              handleSelectEdit(cat, sub);
            }}
          />

          {/* NEW THIS WEEK — Seasonal Preview Carousel */}
          <section
            id="newThisWeek"
            className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-24 border-b border-[#E6E3DC]"
          >
            <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-10 gap-4">
              <div>
                <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F] mb-2.5">
                  Seasonal Preview
                  <span aria-hidden="true" className="mx-2 text-[#C8C3B8]">
                    ·
                  </span>
                  <span className="tabular-nums">{activeProducts.length} Silhouettes</span>
                </p>
                <h2 className="xiv-display-lg">New This Week</h2>
              </div>

              <div className="flex items-center gap-5">
                <button
                  type="button"
                  onClick={() => {
                    resetAllFilters();
                    setIsExpandedGrid(true);
                    scrollToCatalog();
                  }}
                  className="text-xs font-medium tracking-[0.06em] text-[#141413] hover:text-[#9A7B4F] border-b border-[#141413]/40 hover:border-[#9A7B4F] pb-0.5 transition-colors cursor-pointer shrink-0"
                >
                  View Complete Catalog
                </button>

                {activeProducts.length > 4 && (
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() =>
                        setWeekOffset(
                          (prev) => (prev - 1 + activeProducts.length) % activeProducts.length
                        )
                      }
                      aria-label="Previous week items"
                      className="w-9 h-9 border border-[#E6E3DC] hover:border-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronLeft className="w-4 h-4 stroke-[1.6]" />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setWeekOffset((prev) => (prev + 1) % activeProducts.length)
                      }
                      aria-label="Next week items"
                      className="w-9 h-9 border border-[#E6E3DC] hover:border-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] inline-flex items-center justify-center transition-colors cursor-pointer"
                    >
                      <ChevronRight className="w-4 h-4 stroke-[1.6]" />
                    </button>
                  </div>
                )}
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-7">
              {weekSlice.map((item) => renderCoutureProductCard(item))}
            </div>
          </section>

          {/* XAPIC COLLECTIONS 2026 — Signature Couture Lookbook Grid */}
          <section
            id="catalogSection"
            className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-20 sm:py-28"
          >
            <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#E6E3DC]">
              <div className="max-w-2xl">
                <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F] mb-3">
                  The Collections
                  <span aria-hidden="true" className="mx-2 text-[#C8C3B8]">
                    ·
                  </span>
                  Tiruppur Atelier 2026
                </p>
                <h2 className="xiv-display-lg">Xapic Collections 2026</h2>
              </div>

              <p className="text-sm text-[#66635C] max-w-md leading-relaxed">
                Tailored from pure 220 GSM combed cotton. Filter by edition, size, silhouette, or
                shade to inspect full garment details.
              </p>
            </div>

            {/* Editorial Filter & Sort Toolbar */}
            <div className="py-6 flex flex-wrap items-center justify-between border-b border-[#E6E3DC] gap-4">
              {/* Segmented Collection Edition Tabs */}
              <div
                role="tablist"
                aria-label="Filter by collection"
                className="flex items-center gap-1 bg-[#F3F2EE] p-1"
              >
                {(['all', 'boys', 'girls'] as const).map((cat) => {
                  const isActive = activeCategory === cat;
                  return (
                    <button
                      key={cat}
                      role="tab"
                      aria-selected={isActive}
                      type="button"
                      onClick={() => {
                        setActiveCategory(cat);
                        setActiveSubcategory('all');
                      }}
                      className={`px-4 py-2 text-xs font-medium tracking-[0.04em] transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        isActive
                          ? 'bg-[#FFFFFF] text-[#141413] shadow-xs'
                          : 'text-[#66635C] hover:text-[#141413]'
                      }`}
                    >
                      {cat === 'all' ? 'All Editions' : cat === 'boys' ? 'Boys' : 'Girls'}
                    </button>
                  );
                })}
              </div>

              {/* Filter Toggle & Sort Selectors */}
              <div className="flex flex-wrap items-center gap-5 sm:gap-7 text-xs">
                <button
                  type="button"
                  onClick={() => setIsFiltersOpen((prev) => !prev)}
                  className="inline-flex items-center gap-2 font-medium text-[#141413] hover:text-[#9A7B4F] transition-colors cursor-pointer whitespace-nowrap"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5 stroke-[1.6]" />
                  <span>{isFiltersOpen ? 'Hide Filters' : 'Refine Filters'}</span>
                </button>

                {hasActiveFilters && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-[#9A7B4F] hover:text-[#141413] underline transition-colors cursor-pointer whitespace-nowrap"
                  >
                    Reset all
                  </button>
                )}

                <div className="flex items-center gap-3 text-xs border-l border-[#E6E3DC] pl-5">
                  <span className="text-[#66635C]">Sort</span>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSort(currentSort === 'price-asc' ? 'featured' : 'price-asc')
                    }
                    className={`py-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                      currentSort === 'price-asc'
                        ? 'border-[#9A7B4F] text-[#141413] font-medium'
                        : 'border-transparent text-[#66635C] hover:text-[#141413]'
                    }`}
                  >
                    Price: Low–High
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentSort(currentSort === 'price-desc' ? 'featured' : 'price-desc')
                    }
                    className={`py-0.5 border-b transition-colors cursor-pointer whitespace-nowrap ${
                      currentSort === 'price-desc'
                        ? 'border-[#9A7B4F] text-[#141413] font-medium'
                        : 'border-transparent text-[#66635C] hover:text-[#141413]'
                    }`}
                  >
                    Price: High–Low
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Atelier Filter Matrix */}
            {isFiltersOpen && (
              <div className="py-7 border-b border-[#E6E3DC] grid grid-cols-1 md:grid-cols-3 gap-8 bg-[#F3F2EE]/45 px-5 sm:px-7">
                {/* Size Grid */}
                <div>
                  <p className="text-xs font-medium tracking-[0.08em] text-[#141413] mb-3">
                    Size
                  </p>
                  <div className="grid grid-cols-5 gap-2">
                    {['2-3Y', '4-5Y', '6-7Y', '8-9Y', '10-12Y'].map((sz) => {
                      const isActive = activeSize === sz;
                      return (
                        <button
                          key={sz}
                          type="button"
                          onClick={() => setActiveSize(isActive ? '' : sz)}
                          className={`h-9 border text-xs font-medium transition-colors cursor-pointer tabular-nums ${
                            isActive
                              ? 'border-[#141413] bg-[#141413] text-[#FAFAF8]'
                              : 'border-[#D8D4CA] bg-white text-[#141413] hover:border-[#141413]'
                          }`}
                        >
                          {formatSize(sz)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Subcategory Selector */}
                <div>
                  <p className="text-xs font-medium tracking-[0.08em] text-[#141413] mb-3">
                    Silhouette
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {SUBCATEGORIES_BY_GENDER[activeCategory].map((sub) => {
                      if (sub.id === 'all') return null;
                      const subCount = activeProducts.filter((p) => {
                        const catOk = activeCategory === 'all' || p.category === activeCategory;
                        return catOk && getProductSubcategory(p) === sub.id;
                      }).length;
                      if (subCount === 0) return null;
                      const isActive = activeSubcategory === sub.id;
                      return (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setActiveSubcategory(isActive ? 'all' : sub.id)}
                          className={`px-3 h-8 border text-xs font-medium transition-colors cursor-pointer ${
                            isActive
                              ? 'border-[#141413] bg-[#141413] text-[#FAFAF8]'
                              : 'border-[#D8D4CA] bg-white text-[#4A4741] hover:border-[#141413] hover:text-[#141413]'
                          }`}
                        >
                          {sub.shortLabel || sub.label}{' '}
                          <span
                            className={`tabular-nums ${
                              isActive ? 'text-[#C5B08B]' : 'text-[#9A7B4F]'
                            }`}
                          >
                            ({subCount})
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Color Swatches */}
                <div>
                  <p className="text-xs font-medium tracking-[0.08em] text-[#141413] mb-3">
                    Shade Palette
                  </p>
                  <div className="flex flex-wrap gap-2.5">
                    {availableColors.map(([name, hex]) => {
                      const isActive = activeColor === name;
                      return (
                        <button
                          key={name}
                          type="button"
                          title={name}
                          aria-label={`Filter color ${name}`}
                          onClick={() => setActiveColor(isActive ? '' : name)}
                          className={`w-7 h-7 rounded-full border border-[#CFCAC0] cursor-pointer transition-transform hover:scale-105 ${
                            isActive ? 'ring-2 ring-[#141413] ring-offset-2' : ''
                          }`}
                          style={{ backgroundColor: hex }}
                        />
                      );
                    })}
                  </div>
                </div>
              </div>
            )}

            {/* 3-Column Couture Lookbook Grid */}
            {filteredProducts.length === 0 ? (
              <div className="py-20 text-center border-b border-[#E6E3DC]">
                <p className="maison-serif text-3xl text-[#141413] mb-2">
                  No matching silhouettes found
                </p>
                <p className="text-sm text-[#66635C] mb-7">
                  Clear your active filters to explore the complete Xapic seasonal collection.
                </p>
                <button
                  type="button"
                  onClick={resetAllFilters}
                  className="px-7 py-3 bg-[#141413] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] cursor-pointer hover:bg-[#2C2B28] transition-colors"
                >
                  Reset Filters
                </button>
              </div>
            ) : (
              <>
                <div className="pt-12 grid grid-cols-2 lg:grid-cols-3 gap-x-5 sm:gap-x-8 gap-y-12 sm:gap-y-14">
                  {visibleCollections.map((item) => renderCoutureProductCard(item))}
                </div>

                {!hasActiveFilters && filteredProducts.length > 6 && (
                  <div className="flex justify-center mt-14">
                    <button
                      type="button"
                      onClick={() => setIsExpandedGrid((prev) => !prev)}
                      className="inline-flex items-center gap-2.5 px-8 py-3.5 border border-[#141413] text-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors cursor-pointer"
                    >
                      <span>
                        {isExpandedGrid
                          ? 'Show Fewer Silhouettes'
                          : `View All ${filteredProducts.length} Silhouettes`}
                      </span>
                      {isExpandedGrid ? (
                        <ChevronUp className="w-4 h-4 stroke-[1.6]" />
                      ) : (
                        <ChevronDown className="w-4 h-4 stroke-[1.6]" />
                      )}
                    </button>
                  </div>
                )}
              </>
            )}
          </section>

          {/* Tiruppur Atelier Monograph */}
          <XapicAtelierLookbook
            onOpenClubModal={() => setIsClubModalOpen(true)}
            onExploreCollection={scrollToCatalog}
            onSelectCategory={handleSelectEdit}
            isClubMember={isClubMember}
          />

          {/* =====================================================================
              PRE-FOOTER HIGH-RESOLUTION XAPIC EDITORIAL COLLAGE BANNER
              ===================================================================== */}
          <section
            aria-label="XAPIC 2026 Spring Summer Collection Banner"
            className="w-full bg-[#FFFFFF] border-t border-[#ECEAE4] overflow-hidden"
          >
            <div className="relative w-full max-w-[1680px] mx-auto bg-[#FFFFFF]">
              <img
                src={xapicFooterCollageImg}
                alt="XAPIC 2026 Spring Summer Editorial Collage"
                referrerPolicy="no-referrer"
                loading="lazy"
                className="w-full h-auto block select-none"
              />

              {/* Centered XAPIC Brand Lockup & Interactive Shop Now CTA */}
              <div className="absolute left-1/2 top-[50%] -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center text-center px-2">
                <h2 className="font-sans font-bold tracking-[0.14em] uppercase text-[#0B0B0A] text-[clamp(16px,3.1vw,46px)] leading-none">
                  XAPIC
                </h2>
                <p className="mt-1 sm:mt-2.5 text-[clamp(8.5px,1.2vw,17px)] font-normal tracking-[0.04em] text-[#1C1B19] leading-snug">
                  2026 Spring / Summer
                  <br />
                  XAPIC Collection
                </p>
                <button
                  type="button"
                  onClick={() => {
                    resetAllFilters();
                    scrollToCatalog();
                  }}
                  className="mt-1.5 sm:mt-3.5 px-3 sm:px-6 py-0.5 sm:py-1.5 border border-[#141413] bg-white/90 hover:bg-[#141413] text-[#141413] hover:text-white text-[clamp(8px,1.05vw,14px)] font-medium tracking-[0.06em] transition-colors cursor-pointer whitespace-nowrap"
                >
                  shop now
                </button>
              </div>
            </div>
          </section>
        </main>
      )}

      {/* =====================================================================
          3. OBSIDIAN COUTURE MAISON FOOTER
          ===================================================================== */}
      <footer className="bg-[#141413] text-[#E6E3DC] border-t border-white/10">
        <div className="max-w-[1440px] mx-auto px-5 sm:px-8 lg:px-12 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-12 pb-14 border-b border-white/10">
            {/* Brand Heritage */}
            <div className="lg:col-span-4">
              <button
                type="button"
                onClick={() => {
                  setStoreView('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="maison-serif text-2xl font-medium tracking-[0.2em] text-[#FAFAF8] inline-block mb-4 cursor-pointer"
              >
                XAPIC
              </button>
              <p className="text-xs sm:text-[13px] leading-relaxed text-[#A8A49B] max-w-sm">
                Architectural 220 GSM pure combed-cotton essentials tailored directly at our
                Tiruppur looms for effortless comfort, clean drape, and lasting wear.
              </p>
            </div>

            {/* Collections */}
            <div className="lg:col-span-2">
              <h3 className="text-xs font-medium tracking-[0.1em] text-[#C5B08B] mb-4">
                Collections
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#C9C5BC]">
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectEdit('all')}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    All Editions
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectEdit('boys')}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    Boys Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => handleSelectEdit('girls')}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    Girls Collection
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => scrollToTarget('approach')}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    The Tiruppur Atelier
                  </button>
                </li>
              </ul>
            </div>

            {/* Client Services */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-medium tracking-[0.1em] text-[#C5B08B] mb-4">
                Client Services
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-[13px] text-[#C9C5BC]">
                <li>
                  <button
                    type="button"
                    onClick={() => setIsClubModalOpen(true)}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    XAPIC Club 15% Off (DWL40)
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setIsPincodeModalOpen(true)}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer tabular-nums"
                  >
                    Delivery PIN ({userLocation.pincode})
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => openBagPage('bag')}
                    className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
                  >
                    Shopping Bag &amp; Favourites
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={handleAccessAdminPortal}
                    className="text-[#FAFAF8] font-medium hover:text-[#C5B08B] transition-colors cursor-pointer"
                  >
                    Studio Admin
                  </button>
                </li>
              </ul>
            </div>

            {/* Atelier Coordinates */}
            <div className="lg:col-span-3">
              <h3 className="text-xs font-medium tracking-[0.1em] text-[#C5B08B] mb-4">
                Tiruppur Atelier
              </h3>
              <address className="not-italic space-y-2 text-xs sm:text-[13px] text-[#C9C5BC]">
                <p>Kangeyam Road Looms</p>
                <p className="tabular-nums">Tiruppur 641604, Tamil Nadu</p>
                <p className="pt-1">
                  <a
                    href="mailto:support@xapickids.com"
                    className="hover:text-[#FAFAF8] transition-colors"
                  >
                    support@xapickids.com
                  </a>
                </p>
                <p className="text-[#A8A49B] text-xs pt-1">UPI · Cards · Cash on Delivery</p>
              </address>
            </div>
          </div>

          <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#8E8A80]">
            <span>&copy; {new Date().getFullYear()} Xapic Kids Store — All rights reserved</span>
            <button
              type="button"
              onClick={() =>
                showToast('Privacy: Your bag and preferences stay encrypted in your browser.')
              }
              className="hover:text-[#FAFAF8] transition-colors cursor-pointer"
            >
              Privacy Policy
            </button>
          </div>
        </div>
      </footer>

      {/* =====================================================================
          4. PRODUCT, CLUB, PINCODE & AUTH MODALS (100% Live Connections Intact)
          ===================================================================== */}
      {quickViewProduct && (
        <XapicProductModal
          product={quickViewProduct}
          isOpen={Boolean(quickViewProduct)}
          onClose={closeQuickView}
          onAddToCart={(productId, size, color) => quickAddToCart(productId, size, color, true)}
          onBuyNow={(productId, size, color) => buyNow(productId, size, color)}
          onToggleWishlist={toggleWishlist}
          isWishlisted={wishlist.includes(quickViewProduct.id)}
          onShowToast={showToast}
          cartItemCount={cartItemCount}
          onOpenBag={() => openBagPage('bag')}
          relatedProducts={activeProducts.filter((p) => p.id !== quickViewProduct.id).slice(0, 4)}
          onSelectRelated={(prod) => setQuickViewProduct(prod)}
        />
      )}

      <XapicClubModal
        isOpen={isClubModalOpen}
        onClose={() => setIsClubModalOpen(false)}
        onApplyClubCoupon={activateClubMembership}
        isClubActive={isClubMember}
      />

      <XapicPincodeModal
        isOpen={isPincodeModalOpen}
        onClose={() => setIsPincodeModalOpen(false)}
        currentPincode={userLocation.pincode}
        currentCity={userLocation.city}
        onSelectLocation={(pincode, city) => {
          setUserLocation({ pincode, city });
          showToast(`Delivery location set to ${city} (${pincode})`);
        }}
      />

      <AuthModal
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onLoginSuccess={handleLoginSuccess}
        initialAdminHint={authInitialAdminHint}
        onShowToast={showToast}
      />

      <AdminRestrictedModal
        isOpen={isAdminRestrictedOpen}
        onClose={() => setIsAdminRestrictedOpen(false)}
        currentUser={currentUser}
        onOpenAdminLogin={() => {
          setAuthInitialAdminHint(true);
          setIsAuthModalOpen(true);
        }}
      />

      {/* Refined Couture Toast */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-50">
          <div
            className={`px-5 py-3.5 text-xs font-medium tracking-[0.03em] flex items-center gap-2.5 shadow-xl ${
              toast.isSuccess
                ? 'bg-[#141413] text-[#FAFAF8] border border-[#9A7B4F]/40'
                : 'bg-[#9F2B2B] text-[#FAFAF8]'
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}
    </div>
  );
}
