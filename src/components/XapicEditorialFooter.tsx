import React, { useState } from 'react';
import { ArrowUpRight, ArrowUp } from 'lucide-react';
import xapicImmersiveFooterImg from '../assets/images/xapic_immersive_footer_1798444263919.jpg';

interface XapicEditorialFooterProps {
  pincode: string;
  onBackToTop: () => void;
  onSelectEdit: (category: 'all' | 'boys' | 'girls') => void;
  onScrollTo: (sectionId: string) => void;
  onOpenClubModal: () => void;
  onOpenPincodeModal: () => void;
  onOpenBag: () => void;
  onOpenAdmin: () => void;
  onPrivacyClick: () => void;
}

export const XapicEditorialFooter: React.FC<XapicEditorialFooterProps> = ({
  pincode,
  onBackToTop,
  onSelectEdit,
  onScrollTo,
  onOpenClubModal,
  onOpenPincodeModal,
  onOpenBag,
  onOpenAdmin,
  onPrivacyClick,
}) => {
  const [imgFailed, setImgFailed] = useState(false);

  const kickerClass =
    'text-[9.5px] sm:text-[10px] font-medium tracking-[0.2em] sm:tracking-[0.24em] uppercase text-[#DFC498] mb-2 sm:mb-2.5 select-none';

  const linkClass =
    'group inline-flex items-center gap-1 sm:gap-1.5 text-[10.5px] sm:text-[13px] font-medium tracking-[0.09em] sm:tracking-[0.12em] uppercase text-white hover:text-[#E8C89B] border-b border-white/30 hover:border-[#E8C89B] pb-0.5 transition-colors duration-200 cursor-pointer text-left leading-[1.45]';

  const linkIconClass =
    'w-2.5 h-2.5 sm:w-3 sm:h-3 text-white/55 group-hover:text-[#E8C89B] group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform duration-200 shrink-0';

  const staticMetaClass =
    'block text-[10.5px] sm:text-[12.5px] font-normal tracking-[0.09em] sm:tracking-[0.12em] uppercase text-white/68 leading-[1.85] sm:leading-[1.9] tabular-nums cursor-default';

  return (
    <footer
      aria-label="Xapic Kids Store Footer"
      className="relative w-full overflow-hidden bg-[#191D21] text-white border-t border-white/15"
    >
      {/* Full-Bleed Immersive Editorial Backdrop */}
      {!imgFailed ? (
        <img
          src={xapicImmersiveFooterImg}
          alt="Xapic Kids Store Tiruppur Atelier Editorial Campaign"
          referrerPolicy="no-referrer"
          loading="lazy"
          onError={() => setImgFailed(true)}
          className="absolute inset-0 w-full h-full object-cover object-[50%_72%] md:object-[50%_58%] select-none pointer-events-none"
        />
      ) : (
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-br from-[#232930] via-[#171B1F] to-[#0E1114]"
        />
      )}

      {/* Measured Edge & Vertical Scrims — Keeps Center Kids Bright While Guaranteeing Crisp Typography */}
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#0C1014]/88 via-[#0D1115]/45 to-[#0A0D10]/78 md:from-[#0E1216]/70 md:via-transparent md:to-[#0A0D10]/76 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="hidden md:block absolute inset-0 bg-gradient-to-r from-[#0D1115]/82 via-transparent to-[#0D1115]/82 pointer-events-none"
      />

      {/* Editorial Foreground Grid */}
      <div className="relative z-10 max-w-[1440px] mx-auto px-4 sm:px-10 lg:px-14 pt-10 sm:pt-16 pb-8 sm:pb-12 min-h-[640px] sm:min-h-[740px] lg:min-h-[800px] flex flex-col justify-between">
        {/* Top Row: Brand & Edition Header + Full-Width Hairline */}
        <div>
          <div className="flex items-start justify-between gap-4 sm:gap-6">
            <p className="text-[11px] sm:text-[14px] font-medium tracking-[0.12em] sm:tracking-[0.14em] uppercase leading-[1.5] text-white">
              XAPIC KIDS STORE
              <br />
              <span className="text-white/70 font-normal">TIRUPPUR ATELIER</span>
            </p>
            <p className="text-[11px] sm:text-[14px] font-medium tracking-[0.12em] sm:tracking-[0.14em] uppercase leading-[1.5] text-white text-right tabular-nums">
              SPRING / SUMMER
              <br />
              <span className="text-white/70 font-normal">2026 EDITION</span>
            </p>
          </div>

          <div className="w-full h-px bg-white/75 mt-4 sm:mt-5 mb-7 sm:mb-11" />

          {/* Two-Side Editorial Directory Flanking the Central Portrait */}
          <div className="grid grid-cols-2 gap-x-4 sm:gap-x-8 gap-y-8 items-start">
            {/* Left Column: Clickable Navigation Links (Pure White + Hairline Underline + ArrowUpRight) */}
            <nav
              aria-label="Footer Navigation"
              className="space-y-5 sm:space-y-7 max-w-[310px] min-w-0"
            >
              <div>
                <p className={kickerClass}>Explore</p>
                <ul className="space-y-2">
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectEdit('all')}
                      className={linkClass}
                    >
                      <span>ALL EDITIONS</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectEdit('boys')}
                      className={linkClass}
                    >
                      <span>BOYS COLLECTION</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onSelectEdit('girls')}
                      className={linkClass}
                    >
                      <span>GIRLS COLLECTION</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('newThisWeek')}
                      className={linkClass}
                    >
                      <span>NEW THIS WEEK</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('trendingEditorial')}
                      className={linkClass}
                    >
                      <span>TRENDING LOOKBOOK</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={() => onScrollTo('approach')}
                      className={linkClass}
                    >
                      <span>TIRUPPUR ATELIER</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className={kickerClass}>Client Services</p>
                <ul className="space-y-2">
                  <li>
                    <button
                      type="button"
                      onClick={onOpenClubModal}
                      className={linkClass}
                    >
                      <span>XAPIC CLUB 15%</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onOpenPincodeModal}
                      className={`${linkClass} tabular-nums`}
                    >
                      <span>PIN ({pincode})</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onOpenBag}
                      className={linkClass}
                    >
                      <span>BAG &amp; FAVOURITES</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                </ul>
              </div>

              <div>
                <p className={kickerClass}>Studio</p>
                <ul className="space-y-2">
                  <li>
                    <button
                      type="button"
                      onClick={onOpenAdmin}
                      className={linkClass}
                    >
                      <span>STUDIO ADMIN</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                  <li>
                    <button
                      type="button"
                      onClick={onPrivacyClick}
                      className={linkClass}
                    >
                      <span>PRIVACY POLICY</span>
                      <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                    </button>
                  </li>
                </ul>
              </div>
            </nav>

            {/* Right Column: Quiet Static Atelier Specs & Coordinates (Muted Silver, No Underline/Arrow) */}
            <div className="space-y-5 sm:space-y-7 ml-auto text-right max-w-[330px] min-w-0">
              <div>
                <p className={kickerClass}>Atelier Standards</p>
                <span className={staticMetaClass}>220 GSM COTTON</span>
                <span className={staticMetaClass}>AGES 2–12 YEARS</span>
                <span className={staticMetaClass}>BIO-WASHED FINISH</span>
                <span className={staticMetaClass}>24H DISPATCH</span>
                <span className={staticMetaClass}>19,000+ PIN CODES</span>
                <span className={staticMetaClass}>15-DAY EXCHANGE</span>
              </div>

              <address className="not-italic">
                <p className={kickerClass}>Coordinates</p>
                <span className={staticMetaClass}>KANGEYAM ROAD</span>
                <span className={staticMetaClass}>TIRUPPUR 641604</span>
                <div className="pt-1.5">
                  <a
                    href="mailto:support@xapickids.com"
                    className={`${linkClass} break-all sm:break-normal`}
                  >
                    <span>SUPPORT@XAPICKIDS.COM</span>
                    <ArrowUpRight className={linkIconClass} aria-hidden="true" />
                  </a>
                </div>
              </address>

              <div>
                <p className={kickerClass}>Payments</p>
                <span className={staticMetaClass}>UPI · CARDS · COD</span>
                <span className={staticMetaClass}>
                  &copy; {new Date().getFullYear()} XAPIC KIDS
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Hairline & Editorial Brand Signature Bar (Leaves Clear Portrait Space Above on Mobile) */}
        <div className="pt-44 sm:pt-36 md:pt-14">
          <div className="w-full h-px bg-white/75 mb-4 sm:mb-5" />
          <div className="flex items-end justify-between gap-3">
            <button
              type="button"
              onClick={onBackToTop}
              className="group inline-flex items-center gap-1.5 sm:gap-2 text-[10.5px] sm:text-[13.5px] font-medium tracking-[0.11em] sm:tracking-[0.14em] uppercase text-white hover:text-[#E8C89B] border-b border-white/35 hover:border-[#E8C89B] pb-0.5 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>WWW.XAPICKIDS.COM</span>
              <ArrowUp
                className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-white/65 group-hover:text-[#E8C89B] group-hover:-translate-y-0.5 transition-transform shrink-0"
                aria-hidden="true"
              />
            </button>

            <button
              type="button"
              onClick={onBackToTop}
              aria-label="Xapic Kids Store — Scroll to top"
              className="maison-serif font-semibold text-[28px] sm:text-[44px] leading-[0.88] tracking-[0.03em] text-white hover:text-[#E8C89B] transition-colors cursor-pointer whitespace-nowrap"
            >
              Xapic
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
