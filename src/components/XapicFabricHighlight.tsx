import React from 'react';
import { ArrowRight } from 'lucide-react';
import highlightMacroImg from '../assets/images/highlight_fabric_macro_1798440810867.jpg';
import highlightFrontImg from '../assets/images/highlight_garment_front_1798440809674.jpg';
import highlightBackImg from '../assets/images/highlight_garment_back_1798440810153.jpg';

interface XapicFabricHighlightProps {
  onInspectProduct: () => void;
}

export const XapicFabricHighlight: React.FC<XapicFabricHighlightProps> = ({
  onInspectProduct,
}) => {
  return (
    <section
      id="fabricHighlightSection"
      aria-label="Fabric Craftsmanship Highlight"
      className="w-full bg-[#FFFFFF] border-t border-[#ECEAE4] py-12 sm:py-16"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12">
        {/* Exact 2x2 Minimalist Editorial Highlight Grid (Adapts cleanly on narrow mobile) */}
        <div className="grid grid-cols-2 gap-[6px] sm:gap-2 bg-[#FFFFFF]">
          {/* TOP-LEFT: Pure Minimalist Editorial Spec Panel */}
          <div className="col-span-2 md:col-span-1 bg-[#F3F3F1] md:aspect-[3/3.4] p-6 sm:p-10 lg:p-16 flex flex-col justify-between gap-8">
            <div>
              <p className="text-[13px] sm:text-[17px] font-normal tracking-[0.01em] text-[#141413]">
                Girls 2–12Y
              </p>
            </div>

            <div className="max-w-[360px] pt-2 md:pt-10">
              <h2 className="font-sans font-extrabold uppercase tracking-[-0.02em] text-[#1A1A19] text-[32px] sm:text-[46px] lg:text-[52px] leading-[0.94]">
                SIDE-BOW
                <br />
                COTTON TEE
              </h2>

              <p className="mt-4 sm:mt-5 text-[13px] sm:text-[14px] font-medium text-[#1F1F1E]">
                External fabric: 100% Combed Cotton
              </p>

              <p className="mt-2.5 sm:mt-3 text-[13px] sm:text-[14px] leading-relaxed text-[#3F3E3B]">
                Made from soft, breathable 220 GSM bio-washed Tiruppur cotton, this tee is crafted
                for effortless all-day wear.
              </p>

              <button
                type="button"
                onClick={onInspectProduct}
                className="mt-6 sm:mt-7 inline-flex items-center gap-2 text-[11px] font-medium tracking-[0.16em] sm:tracking-[0.18em] uppercase text-[#141413] hover:text-[#C8432E] border-b border-[#141413]/40 hover:border-[#C8432E] pb-1 transition-colors cursor-pointer"
              >
                <span>Inspect Sunset Orange · ₹599</span>
                <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
              </button>
            </div>
          </div>

          {/* TOP-RIGHT: Extreme Macro Fabric & Side-Bow Ribbon Detail */}
          <button
            type="button"
            onClick={onInspectProduct}
            aria-label="Inspect 220 GSM combed cotton side-bow detail"
            className="col-span-2 md:col-span-1 group relative bg-[#F3F3F1] aspect-[4/3] sm:aspect-[4/3.6] md:aspect-[3/3.4] overflow-hidden cursor-pointer block w-full text-left"
          >
            <img
              src={highlightMacroImg}
              alt="Macro close-up of Xapic 220 GSM combed cotton jersey weave and side-bow ribbon"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </button>

          {/* BOTTOM-LEFT: Clean Pure-White Studio Flat-Lay Front */}
          <button
            type="button"
            onClick={onInspectProduct}
            aria-label="Inspect front view of Xapic Sunset Orange Side-Bow Cotton Tee"
            className="col-span-1 group relative bg-[#FFFFFF] aspect-[3/4] md:aspect-[3/3.4] overflow-hidden cursor-pointer block w-full text-left border border-[#F2F1EE]"
          >
            <img
              src={highlightFrontImg}
              alt="Front studio flat-lay of Xapic Sunset Orange Side-Bow Cotton Tee"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </button>

          {/* BOTTOM-RIGHT: Clean Pure-White Studio Flat-Lay Back */}
          <button
            type="button"
            onClick={onInspectProduct}
            aria-label="Inspect back view of Xapic Sunset Orange Side-Bow Cotton Tee"
            className="col-span-1 group relative bg-[#FFFFFF] aspect-[3/4] md:aspect-[3/3.4] overflow-hidden cursor-pointer block w-full text-left border border-[#F2F1EE]"
          >
            <img
              src={highlightBackImg}
              alt="Back studio flat-lay of Xapic Sunset Orange Side-Bow Cotton Tee"
              referrerPolicy="no-referrer"
              loading="lazy"
              className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </button>
        </div>
      </div>
    </section>
  );
};
