import React, { useState, useEffect, useMemo } from 'react';
import { X, ChevronLeft, ChevronRight, ArrowRight } from 'lucide-react';

export interface EditorialLook {
  id: string;
  lookNumber: string;
  title: string;
  subtitle: string;
  image: string;
  group: 'boys' | 'girls' | 'campaign';
  shopCategory: 'all' | 'boys' | 'girls';
  shopSubcategory: string;
  objectPosition?: string;
}

const EDITORIAL_LOOKS: EditorialLook[] = [
  {
    id: 'look-01',
    lookNumber: '01',
    title: 'Sand Fleece Studio Co-Ord',
    subtitle: 'Brushed 220 GSM cotton fleece pullover & relaxed shorts',
    image: '/assets/aistudio/download__18__ceebcbde.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'hoodies',
    objectPosition: 'object-top',
  },
  {
    id: 'look-02',
    lookNumber: '02',
    title: 'Vintage Swing Denim Pinafore',
    subtitle: 'Structured denim overalls over ivory puff-sleeve cotton',
    image: '/assets/aistudio/download__10__e099af76.jpg',
    group: 'girls',
    shopCategory: 'girls',
    shopSubcategory: 'trousers',
    objectPosition: 'object-top',
  },
  {
    id: 'look-03',
    lookNumber: '03',
    title: 'Olive Atelier Utility Set',
    subtitle: 'Tailored utility overshirt paired with sand twill chinos',
    image: '/assets/aistudio/download__7__b9712675.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'trousers',
    objectPosition: 'object-top',
  },
  {
    id: 'look-04',
    lookNumber: '04',
    title: 'Golden Hour Sibling Portrait',
    subtitle: 'Seasonal sun-drenched editorial campaign study',
    image: '/assets/aistudio/HUGO_ALDATZ_494b3af8.jpg',
    group: 'campaign',
    shopCategory: 'all',
    shopSubcategory: 'all',
    objectPosition: 'object-top',
  },
  {
    id: 'look-05',
    lookNumber: '05',
    title: 'Mocha Raglan Street Hoodie',
    subtitle: 'Contrast-sleeve jersey hoodie & charcoal wide trousers',
    image: '/assets/aistudio/download__19__885ee9c0.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'hoodies',
    objectPosition: 'object-top',
  },
  {
    id: 'look-06',
    lookNumber: '06',
    title: 'Chambray Utility Romper',
    subtitle: 'Light-wash belted denim jumpsuit with studio cap',
    image: '/assets/aistudio/download__13__0e3e5372.jpg',
    group: 'girls',
    shopCategory: 'girls',
    shopSubcategory: 'shorts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-07',
    lookNumber: '07',
    title: 'Breton Stripe & Sand Joggers',
    subtitle: 'Combed stripe tee with tailored sand cuff joggers',
    image: '/assets/aistudio/download__9__61d70a99.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'trousers',
    objectPosition: 'object-top',
  },
  {
    id: 'look-08',
    lookNumber: '08',
    title: 'Ivory Cotton Play Overalls',
    subtitle: 'Relaxed ecru canvas dungarees over striped jersey',
    image: '/assets/aistudio/download__12__e457c575.jpg',
    group: 'girls',
    shopCategory: 'girls',
    shopSubcategory: 'trousers',
    objectPosition: 'object-top',
  },
  {
    id: 'look-09',
    lookNumber: '09',
    title: 'Sky-Blue Court Active Set',
    subtitle: 'Colorblock breathable tennis tee & crisp white shorts',
    image: '/assets/aistudio/Boys_New_Arrivals___Seed_Heritage_AU__1__96aa579f.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'sportswear',
    objectPosition: 'object-top',
  },
  {
    id: 'look-10',
    lookNumber: '10',
    title: 'Steel-Blue Textured Co-Ord',
    subtitle: 'Waffle-knit pocket tee & matching comfort shorts',
    image: '/assets/aistudio/Boys_New_Arrivals___Seed_Heritage_AU_d94b31e2.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'shorts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-11',
    lookNumber: '11',
    title: 'Sunlit Yellow Gingham Dress',
    subtitle: 'Breezy check summer sundress for warm afternoons',
    image: '/assets/aistudio/kids_Fashion____bd3510f5.jpg',
    group: 'girls',
    shopCategory: 'girls',
    shopSubcategory: 'dresses',
    objectPosition: 'object-top',
  },
  {
    id: 'look-12',
    lookNumber: '12',
    title: 'Sunburst Colorblock Tee',
    subtitle: 'Coral & ochre panel tee with rolled ivory chino shorts',
    image: '/assets/aistudio/download__17__82baeca5.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'tshirts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-13',
    lookNumber: '13',
    title: 'Mint Pocket & Forest Shorts',
    subtitle: 'Dual-tone patch pocket tee with pine play shorts',
    image: '/assets/aistudio/download__16__76c73717.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'shorts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-14',
    lookNumber: '14',
    title: 'Butter-Yellow Summer Set',
    subtitle: 'Sleeveless combed jersey top & soft drawstring shorts',
    image: '/assets/aistudio/download__15__da0a7f0b.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'shorts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-15',
    lookNumber: '15',
    title: 'Washed Sky Denim Co-Ord',
    subtitle: 'Relaxed light-wash button shirt & structured denim shorts',
    image: '/assets/aistudio/download__14__674aca9e.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'tshirts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-16',
    lookNumber: '16',
    title: 'Midnight Skate Graphic Tee',
    subtitle: 'Heavyweight navy cotton tee styled with heritage denim',
    image: '/assets/aistudio/download__11__bb196a16.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'tshirts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-17',
    lookNumber: '17',
    title: 'Studio Blocks Play Study',
    subtitle: 'Heather grey jersey tee & midnight active shorts',
    image: '/assets/aistudio/Dia_das_Crian_as_-_Lojas_Avenida_e04f807b.jpg',
    group: 'campaign',
    shopCategory: 'boys',
    shopSubcategory: 'tshirts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-18',
    lookNumber: '18',
    title: 'Garden Tunnel Playwear',
    subtitle: 'Soft ivory cotton tee crafted for unrestricted motion',
    image: '/assets/aistudio/j_3c976749.jpg',
    group: 'campaign',
    shopCategory: 'boys',
    shopSubcategory: 'shorts',
    objectPosition: 'object-center',
  },
  {
    id: 'look-19',
    lookNumber: '19',
    title: 'Ochre Mandarin Collar Set',
    subtitle: 'Warm saffron cotton shirt & tailored navy shorts',
    image: '/assets/aistudio/Treasure_of_Art_Tools_b06f513f.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'tshirts',
    objectPosition: 'object-top',
  },
  {
    id: 'look-20',
    lookNumber: '20',
    title: 'Starlight Stripe & Sky Cargos',
    subtitle: 'Graphic Breton tee paired with sky-blue cargo joggers',
    image: '/assets/aistudio/download__8__0d7ab00c.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'trousers',
    objectPosition: 'object-top',
  },
  {
    id: 'look-21',
    lookNumber: '21',
    title: 'Teal Heritage Check Flannel',
    subtitle: 'Brushed woven plaid shirt layered over classic denim',
    image: '/assets/aistudio/download__6__535e035c.jpg',
    group: 'boys',
    shopCategory: 'boys',
    shopSubcategory: 'tshirts',
    objectPosition: 'object-top',
  },
];

interface XapicTrendingEditorialProps {
  onShopMatchingStyle: (category: 'all' | 'boys' | 'girls', subcategory: string) => void;
}

export const XapicTrendingEditorial: React.FC<XapicTrendingEditorialProps> = ({
  onShopMatchingStyle,
}) => {
  const [activeFilter, setActiveFilter] = useState<'all' | 'boys' | 'girls' | 'campaign'>('all');
  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [failedLooks, setFailedLooks] = useState<Record<string, boolean>>({});

  const filteredLooks = useMemo(() => {
    if (activeFilter === 'all') return EDITORIAL_LOOKS;
    return EDITORIAL_LOOKS.filter((look) => look.group === activeFilter);
  }, [activeFilter]);

  const activeLightboxLook =
    lightboxIndex !== null && filteredLooks[lightboxIndex]
      ? filteredLooks[lightboxIndex]
      : null;

  useEffect(() => {
    if (lightboxIndex === null) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setLightboxIndex(null);
      } else if (e.key === 'ArrowRight') {
        setLightboxIndex((prev) =>
          prev === null ? null : (prev + 1) % filteredLooks.length
        );
      } else if (e.key === 'ArrowLeft') {
        setLightboxIndex((prev) =>
          prev === null
            ? null
            : (prev - 1 + filteredLooks.length) % filteredLooks.length
        );
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [lightboxIndex, filteredLooks.length]);

  const openLookById = (lookId: string) => {
    setActiveFilter('all');
    const idx = EDITORIAL_LOOKS.findIndex((l) => l.id === lookId);
    setLightboxIndex(idx >= 0 ? idx : 0);
  };

  const scrollToGallery = () => {
    document
      .getElementById('editorialLookbookGallery')
      ?.scrollIntoView({ behavior: 'smooth' });
  };

  const counts = useMemo(
    () => ({
      all: EDITORIAL_LOOKS.length,
      boys: EDITORIAL_LOOKS.filter((l) => l.group === 'boys').length,
      girls: EDITORIAL_LOOKS.filter((l) => l.group === 'girls').length,
      campaign: EDITORIAL_LOOKS.filter((l) => l.group === 'campaign').length,
    }),
    []
  );

  return (
    <section
      id="trendingEditorial"
      className="w-full bg-[#FFFFFF] text-[#141413] border-b border-[#ECEAE4]"
    >
      {/* =====================================================================
          1. EXACT ROMONA KEVEŽA "TRENDING" EDITORIAL HEADER LOCKUP
          ===================================================================== */}
      <div className="max-w-[1100px] mx-auto px-4 sm:px-8 pt-14 sm:pt-28 pb-10 sm:pb-12 text-center">
        {/* Kicker + Short Delicate Rule */}
        <p className="text-[11px] sm:text-[13px] font-normal tracking-[0.32em] uppercase text-[#5E5B55]">
          XAPIC
        </p>
        <div className="w-28 sm:w-44 h-px bg-[#8A8A8A] mx-auto mt-3 mb-4" />

        {/* Oversized Italic Serif TRENDING Title */}
        <h2 className="maison-serif italic font-normal text-[clamp(36px,11vw,74px)] tracking-[0.1em] sm:tracking-[0.12em] uppercase text-[#141413] leading-none">
          TRENDING
        </h2>

        {/* Wide Centered Hairline Rule */}
        <div className="max-w-[780px] w-full h-px bg-[#8A8A8A] mx-auto mt-5 sm:mt-6 mb-7 sm:mb-9" />

        {/* Italic Serif Sub-Heading */}
        <h3 className="maison-serif italic font-normal text-[15px] sm:text-[21px] tracking-[0.12em] sm:tracking-[0.14em] uppercase text-[#141413]">
          XAPIC COLLECTION IN FULL BLOOM
        </h3>

        {/* Poetic Editorial Copy */}
        <p className="text-[13px] sm:text-[13.5px] text-[#3E3C38] leading-relaxed max-w-[540px] mx-auto mt-3.5">
          The new season whispers in combed cotton—soft, tailored, effortless.
          <br className="hidden sm:inline" /> Embrace the craft of XAPIC, where everyday playwear is stitched in poetry.
        </p>

        {/* Coral-Red Editorial CLICK HERE Link */}
        <p className="text-[13px] text-[#3E3C38] mt-4">
          <button
            type="button"
            onClick={scrollToGallery}
            className="text-[#C8432E] hover:text-[#141413] underline-offset-4 hover:underline font-medium tracking-[0.04em] transition-colors cursor-pointer"
          >
            CLICK HERE
          </button>{' '}
          to view The Xapic 2026 Editorial Lookbook Gallery.
        </p>

        {/* =====================================================================
            2. CENTERED FEATURED CAMPAIGN PORTRAIT FRAME (Exact Width Alignment)
            ===================================================================== */}
        <div className="max-w-[780px] mx-auto mt-10 sm:mt-12 grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
          <button
            type="button"
            onClick={() => openLookById('look-01')}
            className="group relative aspect-[3/4] bg-[#F3F2EE] overflow-hidden cursor-pointer text-left"
          >
            <img
              src="/assets/aistudio/download__18__ceebcbde.jpg"
              alt="Xapic Sand Fleece Studio Co-Ord Editorial"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </button>

          <button
            type="button"
            onClick={() => openLookById('look-02')}
            className="group relative aspect-[3/4] bg-[#F3F2EE] overflow-hidden cursor-pointer text-left"
          >
            <img
              src="/assets/aistudio/download__10__e099af76.jpg"
              alt="Xapic Vintage Swing Denim Pinafore Editorial"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover object-top transition-transform duration-700 ease-out group-hover:scale-[1.03]"
            />
          </button>
        </div>
      </div>

      {/* =====================================================================
          3. FULL 21-LOOK EDITORIAL LOOKBOOK GALLERY (All Local User Images)
          ===================================================================== */}
      <div
        id="editorialLookbookGallery"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 pt-8 sm:pt-10 pb-16 sm:pb-28"
      >
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-5 sm:gap-6 pb-6 sm:pb-7 mb-8 sm:mb-10 border-b border-[#ECEAE4]">
          <div>
            <p className="text-[11px] font-medium tracking-[0.22em] uppercase text-[#9A7B4F] mb-2">
              Studio Archive · 2026
            </p>
            <h3 className="maison-serif text-[28px] sm:text-[40px] font-normal text-[#141413] leading-tight">
              The Lookbook Gallery
            </h3>
          </div>

          {/* Unboxed Editorial Filter Tabs (Single Scrollable Row on Narrow Mobile) */}
          <div
            role="tablist"
            aria-label="Filter lookbook looks"
            className="flex items-center flex-nowrap sm:flex-wrap overflow-x-auto no-scrollbar gap-5 sm:gap-8 text-[11px] font-medium tracking-[0.16em] sm:tracking-[0.18em] uppercase pb-1 sm:pb-0 -mx-1 px-1"
          >
            {(
              [
                { id: 'all', label: `All Looks (${counts.all})` },
                { id: 'boys', label: `Boys Edit (${counts.boys})` },
                { id: 'girls', label: `Girls Edit (${counts.girls})` },
                { id: 'campaign', label: `Campaign (${counts.campaign})` },
              ] as const
            ).map((tab) => {
              const isActive = activeFilter === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => {
                    setActiveFilter(tab.id);
                    setLightboxIndex(null);
                  }}
                  className={`pb-1.5 border-b transition-colors whitespace-nowrap shrink-0 cursor-pointer tabular-nums ${
                    isActive
                      ? 'text-[#141413] border-[#141413]'
                      : 'text-[#737069] border-transparent hover:text-[#141413]'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>
        </div>

        {/* 21-Look Museum Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-x-3.5 sm:gap-x-6 gap-y-8 sm:gap-y-12">
          {filteredLooks.map((look, index) => {
            const imgFailed = Boolean(failedLooks[look.id]);
            return (
              <article key={look.id} className="group flex flex-col min-w-0">
                <button
                  type="button"
                  onClick={() => setLightboxIndex(index)}
                  aria-label={`Inspect Look ${look.lookNumber}: ${look.title}`}
                  className="relative aspect-[3/4] w-full bg-[#F5F4F0] overflow-hidden mb-3.5 cursor-pointer text-left"
                >
                  {imgFailed ? (
                    <div className="w-full h-full flex flex-col items-center justify-center p-5 text-center bg-[#EDEAE2]">
                      <span className="maison-serif text-lg tracking-[0.2em] text-[#141413]">
                        XAPIC
                      </span>
                      <span className="text-xs text-[#66635C] mt-1.5">{look.title}</span>
                    </div>
                  ) : (
                    <img
                      src={look.image}
                      alt={`${look.title} — Xapic Look ${look.lookNumber}`}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedLooks((prev) => ({ ...prev, [look.id]: true }))
                      }
                      className={`w-full h-full object-cover ${
                        look.objectPosition || 'object-top'
                      } transition-transform duration-500 ease-out group-hover:scale-[1.035]`}
                    />
                  )}
                </button>

                <div className="flex items-center justify-between gap-2 text-[10.5px] tracking-[0.18em] uppercase text-[#737069] mb-1 tabular-nums">
                  <span>LOOK {look.lookNumber}</span>
                  <span className="text-[#9A7B4F]">
                    {look.group === 'boys'
                      ? 'Boys'
                      : look.group === 'girls'
                        ? 'Girls'
                        : 'Campaign'}
                  </span>
                </div>

                <h4 className="maison-serif text-[18px] sm:text-[20px] font-normal text-[#141413] leading-snug truncate">
                  {look.title}
                </h4>

                <button
                  type="button"
                  onClick={() =>
                    onShopMatchingStyle(look.shopCategory, look.shopSubcategory)
                  }
                  className="mt-1.5 inline-flex items-center gap-1.5 text-[11px] font-medium tracking-[0.12em] uppercase text-[#5E5B55] hover:text-[#C8432E] transition-colors cursor-pointer self-start"
                >
                  <span>Shop Matching Edit</span>
                  <ArrowRight className="w-3 h-3 stroke-[1.6]" />
                </button>
              </article>
            );
          })}
        </div>
      </div>

      {/* =====================================================================
          4. FULLSCREEN EDITORIAL LOOKBOOK LIGHTBOX
          ===================================================================== */}
      {activeLightboxLook && lightboxIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={`Editorial Look ${activeLightboxLook.lookNumber}`}
          className="fixed inset-0 z-50 bg-[#0A0A09]/94 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={() => setLightboxIndex(null)}
        >
          <div
            className="relative w-full max-w-[1060px] bg-[#FFFFFF] text-[#141413] grid grid-cols-1 md:grid-cols-12 overflow-y-auto md:overflow-hidden shadow-2xl max-h-[92dvh]"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Close Button */}
            <button
              type="button"
              onClick={() => setLightboxIndex(null)}
              aria-label="Close lookbook preview"
              className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-10 h-10 bg-[#000000] text-white hover:text-[#E04F33] flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4 stroke-[1.6]" />
            </button>

            {/* Left: Portrait Photography */}
            <div className="md:col-span-7 bg-[#F5F4F0] relative flex items-center justify-center max-h-[46vh] md:max-h-[86vh] overflow-hidden">
              <img
                src={activeLightboxLook.image}
                alt={activeLightboxLook.title}
                referrerPolicy="no-referrer"
                className="w-full h-full object-contain max-h-[46vh] md:max-h-[86vh]"
              />

              {/* Prev / Next Arrows */}
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + filteredLooks.length) % filteredLooks.length
                  )
                }
                aria-label="Previous look"
                className="absolute left-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#000000]/80 hover:bg-[#000000] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 stroke-[1.5]" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % filteredLooks.length)
                }
                aria-label="Next look"
                className="absolute right-3 top-1/2 -translate-y-1/2 w-10 h-10 bg-[#000000]/80 hover:bg-[#000000] text-white flex items-center justify-center transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 stroke-[1.5]" />
              </button>
            </div>

            {/* Right: Editorial Details & Direct Live Catalog Link */}
            <div className="md:col-span-5 p-5 sm:p-8 lg:p-10 flex flex-col justify-between bg-[#FFFFFF]">
              <div>
                <p className="text-[10.5px] sm:text-[11px] font-medium tracking-[0.22em] sm:tracking-[0.26em] uppercase text-[#9A7B4F] tabular-nums">
                  XAPIC ARCHIVE · LOOK {activeLightboxLook.lookNumber} /{' '}
                  {String(filteredLooks.length).padStart(2, '0')}
                </p>

                <div className="w-16 h-px bg-[#141413]/25 my-4 sm:my-5" />

                <h3 className="maison-serif italic text-2xl sm:text-[36px] font-normal text-[#141413] leading-tight">
                  {activeLightboxLook.title}
                </h3>

                <p className="text-[13px] sm:text-[13.5px] text-[#55524C] leading-relaxed mt-3 sm:mt-4">
                  {activeLightboxLook.subtitle}. Curated to inspire XAPIC&apos;s Tiruppur
                  220 GSM combed-cotton silhouettes designed for all-day comfort and movement.
                </p>
              </div>

              <div className="pt-6 mt-6 sm:pt-8 sm:mt-8 border-t border-[#ECEAE4] space-y-3">
                <button
                  type="button"
                  onClick={() => {
                    const { shopCategory, shopSubcategory } = activeLightboxLook;
                    setLightboxIndex(null);
                    onShopMatchingStyle(shopCategory, shopSubcategory);
                  }}
                  className="w-full h-12 bg-[#000000] hover:bg-[#C8432E] text-white text-[11px] font-medium tracking-[0.2em] uppercase transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  <span>Shop Matching Xapic Collection</span>
                  <ArrowRight className="w-3.5 h-3.5 stroke-[1.6]" />
                </button>

                <div className="flex items-center justify-between text-[11px] tracking-[0.16em] uppercase text-[#737069] pt-1">
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex(
                        (lightboxIndex - 1 + filteredLooks.length) %
                          filteredLooks.length
                      )
                    }
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Previous Look
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setLightboxIndex((lightboxIndex + 1) % filteredLooks.length)
                    }
                    className="hover:text-[#141413] transition-colors cursor-pointer"
                  >
                    Next Look
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
