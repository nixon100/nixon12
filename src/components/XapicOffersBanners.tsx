import React, { useState, useMemo, useEffect } from 'react';
import { Search, ChevronDown } from 'lucide-react';
import { Product } from '../types';
import lookbookSpreadImg from '../assets/images/editorial_lookbook_spread_1797437580759.jpg';
import crimsonCampaignImg from '../assets/images/xapic_kids_crimson_campaign_1795783308119.jpg';
import heroBannerThreeImg from '../assets/images/hero_banner_three_1798286399221.jpg';

interface XapicOffersBannersProps {
  products: Product[];
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onSearchSubmit: () => void;
  onSelectCategory: (category: 'all' | 'boys' | 'girls') => void;
  onSelectSubcategory?: (subcategory: string) => void;
  onOpenProductModal: (product: Product) => void;
  onGoToShop: () => void;
  onSlideThemeChange?: (theme: 'dark' | 'light') => void;
}

export const XapicOffersBanners: React.FC<XapicOffersBannersProps> = ({
  products,
  searchQuery,
  onSearchChange,
  onSearchSubmit,
  onSelectCategory,
  onSelectSubcategory,
  onOpenProductModal,
  onGoToShop,
  onSlideThemeChange,
}) => {
  const [activeSlide, setActiveSlide] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  const campaignSlides = useMemo(() => {
    const valid = products.filter((p) => p && p.image);
    const girlsFeatured =
      products.find((p) => p.category === 'girls' && p.image) || valid[0] || null;
    const boysFeatured =
      products.find((p) => p.category === 'boys' && p.image) || valid[1] || valid[0] || null;

    return [
      {
        id: 'atelier-gallery',
        label: 'Summer 2026 Editorial Campaign',
        image: lookbookSpreadImg,
        theme: 'dark' as const,
        imagePosition: 'object-center',
        featuredProduct: valid[0] || null,
      },
      {
        id: 'crimson-edit',
        label: 'Crimson Studio Campaign',
        image: crimsonCampaignImg,
        theme: 'dark' as const,
        imagePosition: 'object-[50%_20%]',
        featuredProduct: girlsFeatured,
      },
      {
        id: 'organic-studio-edit',
        label: 'Pure Organic Cotton Studio Campaign',
        image: heroBannerThreeImg,
        theme: 'light' as const,
        imagePosition: 'object-[50%_18%]',
        featuredProduct: boysFeatured,
      },
    ];
  }, [products]);

  const currentSlide = campaignSlides[activeSlide] || campaignSlides[0];
  const isLightSlide = currentSlide?.theme === 'light';

  useEffect(() => {
    if (onSlideThemeChange && currentSlide) {
      onSlideThemeChange(currentSlide.theme);
    }
  }, [currentSlide, onSlideThemeChange]);

  useEffect(() => {
    if (isPaused) return;
    const timer = window.setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % campaignSlides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [isPaused, campaignSlides.length]);

  const handleCategoryPick = (cat: 'all' | 'boys' | 'girls') => {
    onSelectCategory(cat);
    if (onSelectSubcategory) onSelectSubcategory('all');
    onGoToShop();
  };

  const scrollPastHero = () => {
    const target =
      document.getElementById('trendingEditorial') ||
      document.getElementById('editorialUtilityBar') ||
      document.getElementById('newThisWeek');
    if (target) {
      target.scrollIntoView({ behavior: 'smooth' });
    } else {
      onGoToShop();
    }
  };

  return (
    <div id="heroSection" className="w-full">
      {/* =====================================================================
          EXACT ROMONA KEVEŽA 100dvh FULL-BLEED PURE PHOTOGRAPHY HERO
          - Full viewport edge-to-edge high-resolution campaign imagery
          - Adaptive controls (white over dark slides, obsidian over light studio slide)
          - Bottom-center delicate downward chevron
          ===================================================================== */}
      <section
        aria-label="Seasonal Campaign Showcase"
        onMouseEnter={() => setIsPaused(true)}
        onMouseLeave={() => setIsPaused(false)}
        className={`relative w-full h-[82dvh] min-h-[500px] sm:h-[100dvh] sm:min-h-[600px] overflow-hidden select-none transition-colors duration-700 ${
          isLightSlide ? 'bg-[#E9ECF0]' : 'bg-[#141413]'
        }`}
      >
        {campaignSlides.map((slide, idx) => {
          const isCurrent = idx === activeSlide;
          const isLight = slide.theme === 'light';
          return (
            <div
              key={slide.id}
              aria-hidden={!isCurrent}
              onClick={() => {
                if (slide.featuredProduct) {
                  onOpenProductModal(slide.featuredProduct);
                }
              }}
              title={slide.featuredProduct ? `Inspect ${slide.featuredProduct.title}` : slide.label}
              className={`absolute inset-0 transition-opacity duration-1000 ease-out cursor-pointer ${
                isLight ? 'pt-16 md:pt-[74px] bg-[#E9ECF0]' : ''
              } ${
                isCurrent ? 'opacity-100 z-10' : 'opacity-0 z-0 pointer-events-none'
              }`}
            >
              <img
                src={slide.image}
                alt={slide.label}
                referrerPolicy="no-referrer"
                loading={idx === 0 ? 'eager' : 'lazy'}
                className={`w-full h-full object-cover ${slide.imagePosition} transition-transform duration-[1800ms] ease-out ${
                  isCurrent ? 'scale-100' : 'scale-[1.03]'
                }`}
              />
              {!isLight && (
                <>
                  {/* Subtle top scrim purely for crisp floating white navbar contrast */}
                  <div className="absolute inset-x-0 top-0 h-36 bg-gradient-to-b from-black/55 via-black/22 to-transparent pointer-events-none" />
                  {/* Subtle bottom vignette purely for crisp white downward chevron contrast */}
                  <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/40 via-black/10 to-transparent pointer-events-none" />
                </>
              )}
            </div>
          );
        })}

        {/* Bottom-Center Delicate Downward Chevron */}
        <button
          type="button"
          onClick={scrollPastHero}
          aria-label="Scroll to Trending Editorial"
          className={`absolute bottom-6 sm:bottom-8 left-1/2 -translate-x-1/2 z-20 w-12 h-12 flex items-center justify-center hover:translate-y-1 transition-all duration-200 cursor-pointer ${
            isLightSlide ? 'text-[#141413]/85 hover:text-[#141413]' : 'text-white/95 hover:text-white'
          }`}
        >
          <ChevronDown
            className={`w-8 h-8 stroke-[1.25] ${
              isLightSlide ? '' : 'drop-shadow-[0_2px_6px_rgba(0,0,0,0.45)]'
            }`}
          />
        </button>

        {/* Subtle Bottom-Left Campaign Frame Index */}
        <div
          role="tablist"
          aria-label="Campaign frames"
          className="absolute bottom-5 sm:bottom-7 left-4 sm:left-10 z-20 flex items-center gap-1.5 sm:gap-3 text-[11px] sm:text-[10px] font-medium tracking-[0.22em] tabular-nums"
        >
          {campaignSlides.map((slide, idx) => {
            const isActive = idx === activeSlide;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${slide.label}`}
                onClick={(e) => {
                  e.stopPropagation();
                  setIsPaused(true);
                  setActiveSlide(idx);
                }}
                className={`min-h-[36px] sm:min-h-0 px-1.5 sm:px-0 flex items-center cursor-pointer`}
              >
                <span
                  className={`pb-0.5 border-b transition-colors ${
                    isLightSlide
                      ? isActive
                        ? 'text-[#141413] border-[#141413]'
                        : 'text-[#141413]/45 border-transparent hover:text-[#141413]'
                      : isActive
                        ? 'text-white border-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]'
                        : 'text-white/55 border-transparent hover:text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.45)]'
                  }`}
                >
                  0{idx + 1}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* =====================================================================
          MINIMALIST ATELIER UTILITY BAR (Collection Jump + Refined Search)
          ===================================================================== */}
      <section
        id="editorialUtilityBar"
        className="w-full bg-[#FFFFFF] border-b border-[#ECEAE4]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-4 sm:py-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 sm:gap-4">
          <div className="flex items-center justify-between sm:justify-start gap-5 sm:gap-9 text-[11px] font-medium tracking-[0.18em] uppercase text-[#66635C]">
            {(['all', 'boys', 'girls'] as const).map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryPick(cat)}
                className="py-1.5 text-[#141413] hover:text-[#E04F33] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                {cat === 'all' ? 'All Editions' : cat === 'boys' ? 'Boys' : 'Girls'}
              </button>
            ))}
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSearchSubmit();
            }}
            className="flex items-center border-b border-[#D8D4CA] focus-within:border-[#141413] h-[38px] px-1 w-full sm:max-w-[290px] transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-[#66635C] shrink-0 mr-2.5 stroke-[1.6]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Search silhouettes, colors..."
              aria-label="Search products"
              className="w-full bg-transparent border-0 outline-none text-[12.5px] text-[#141413] placeholder:text-[#9E9A90]"
            />
          </form>
        </div>
      </section>
    </div>
  );
};
