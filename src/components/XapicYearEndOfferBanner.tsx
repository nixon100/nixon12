import React from 'react';
import { ArrowRight } from 'lucide-react';
import yearEndSaleBannerImg from '../assets/images/year_end_sale_banner_1798440813830.jpg';

interface XapicYearEndOfferBannerProps {
  isCouponApplied: boolean;
  onClaimOffer: () => void;
}

export const XapicYearEndOfferBanner: React.FC<XapicYearEndOfferBannerProps> = ({
  isCouponApplied,
  onClaimOffer,
}) => {
  return (
    <section
      id="yearEndOfferBanner"
      aria-label="Xapic Year End Sale Offer"
      className="relative w-full bg-[#1C2733] overflow-hidden select-none"
    >
      <div className="relative w-full min-h-[470px] sm:h-[540px] lg:h-[660px] xl:h-[740px] overflow-hidden flex">
        {/* Full-Bleed Edge-to-Edge Moody Soft-Focus Campaign Photography */}
        <img
          src={yearEndSaleBannerImg}
          alt="Xapic Kids Year End Sale — Up to 70% Off Editorial Campaign"
          referrerPolicy="no-referrer"
          loading="lazy"
          className="absolute inset-0 w-full h-full object-cover object-[76%_22%] sm:object-[70%_26%]"
        />

        {/* Adaptive Scrim: Stronger Vertical Readability on Narrow Mobile, Clean Left Gradient on Desktop */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[#121A24]/45 sm:bg-transparent pointer-events-none"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#131C26]/78 via-[#1B2530]/35 to-transparent pointer-events-none"
        />

        {/* Delicate Optical Glass / Soft-Edge Vignette */}
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#10161D]/55 via-transparent to-[#10161D]/28 pointer-events-none"
        />

        {/* Editorial Overlay Typography Aligned to Storefront Grid */}
        <div className="relative z-10 w-full max-w-[1440px] mx-auto px-5 sm:px-10 lg:px-14 py-9 sm:py-12 lg:py-14 flex flex-col justify-between">
          {/* Top-Left Wide-Tracked Campaign Header */}
          <div className="flex items-center justify-between gap-4">
            <p className="text-[10.5px] sm:text-[13px] font-normal tracking-[0.22em] uppercase text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)]">
              XAPIC YEAR END SALE
            </p>
            <p className="hidden sm:block text-[11px] font-medium tracking-[0.18em] uppercase text-white/85 drop-shadow-[0_1px_8px_rgba(0,0,0,0.3)]">
              Selected Styles &amp; New Edit
            </p>
          </div>

          {/* Center-Left Monumental Discount Callout */}
          <div className="my-auto py-4 max-w-[680px]">
            <div className="flex flex-col">
              <span className="text-[clamp(18px,2.4vw,34px)] font-normal tracking-[0.02em] text-white/95 leading-none mb-1 sm:mb-2 drop-shadow-[0_2px_16px_rgba(0,0,0,0.32)]">
                up to
              </span>
              <h2 className="font-sans font-light tracking-[-0.02em] text-white text-[clamp(48px,8.8vw,122px)] leading-[0.9] tabular-nums drop-shadow-[0_4px_24px_rgba(0,0,0,0.34)]">
                70<span className="text-[0.66em] font-light align-top ml-0.5">%</span>{' '}
                <span className="font-normal tracking-[0.01em]">OFF</span>
              </h2>
            </div>

            <div className="mt-5 sm:mt-7">
              <button
                type="button"
                onClick={onClaimOffer}
                className="inline-flex items-center gap-2.5 px-5 sm:px-7 py-2.5 sm:py-3 bg-white/95 hover:bg-[#141413] text-[#141413] hover:text-white text-[10.5px] sm:text-[11.5px] font-medium tracking-[0.18em] uppercase transition-colors cursor-pointer backdrop-blur-sm shadow-[0_10px_28px_rgba(0,0,0,0.22)]"
              >
                <span>
                  {isCouponApplied
                    ? 'Offer Applied (DWL40) · Shop Now'
                    : 'Claim Extra 15% (DWL40)'}
                </span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.7]" />
              </button>
            </div>
          </div>

          {/* Bottom-Left Script Accent & Campaign Date */}
          <div className="flex flex-col gap-1">
            <p className="maison-serif italic text-[clamp(19px,2.5vw,32px)] font-normal text-white/95 leading-none drop-shadow-[0_2px_12px_rgba(0,0,0,0.38)]">
              A Year End
            </p>
            <p className="text-[11px] sm:text-[13px] font-medium tracking-[0.22em] uppercase text-white/90 drop-shadow-[0_1px_10px_rgba(0,0,0,0.35)]">
              Limited Atelier Event
            </p>
            <p className="text-[10.5px] sm:text-[12px] font-normal tracking-[0.16em] text-white/80 tabular-nums mt-0.5 drop-shadow-[0_1px_8px_rgba(0,0,0,0.35)]">
              2026.12.27 – 2027.01.01
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
