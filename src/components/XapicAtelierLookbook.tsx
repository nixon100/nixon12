import React from 'react';
import { ArrowRight } from 'lucide-react';

interface XapicAtelierLookbookProps {
  onOpenClubModal: () => void;
  onExploreCollection: () => void;
  onSelectCategory?: (category: 'all' | 'boys' | 'girls', subcategory?: string) => void;
  isClubMember: boolean;
}

const ATELIER_PILLARS = [
  {
    index: '01.',
    title: '220 GSM Pure Combed Cotton',
    description:
      'Knitted directly on Tiruppur looms using long-staple yarns for breathable softness and architectural drape that keeps its shape wash after wash.',
  },
  {
    index: '02.',
    title: 'Bio-Washed Comfort Finish',
    description:
      'Every piece undergoes gentle enzyme bio-washing with skin-safe dyes, ensuring zero irritation and immediate heirloom softness from the very first wear.',
  },
  {
    index: '03.',
    title: 'Direct Atelier Provenance',
    description:
      'Dispatched within 24 hours straight from Kangeyam Road, Tiruppur with 15-day effortless size exchange across 19,000+ Indian postal codes.',
  },
];

export const XapicAtelierLookbook: React.FC<XapicAtelierLookbookProps> = ({
  onOpenClubModal,
  onExploreCollection,
  onSelectCategory,
  isClubMember,
}) => {
  const handleSelectEdit = (cat: 'all' | 'boys' | 'girls', sub = 'all') => {
    if (onSelectCategory) {
      onSelectCategory(cat, sub);
    } else {
      onExploreCollection();
    }
  };

  const approachPhotos = [
    {
      src: '/assets/aistudio/HUGO_ALDATZ_494b3af8.jpg',
      alt: 'Xapic Sibling Editorial Portrait — All Editions',
      caption: 'All Editions',
      cat: 'all' as const,
      objectPosition: 'object-top',
    },
    {
      src: '/assets/aistudio/download__26__89dc1d32.jpg',
      alt: 'Xapic Washed Denim Co-Ord — Boys Tailoring',
      caption: 'Boys Tailoring',
      cat: 'boys' as const,
      objectPosition: 'object-[50%_46%]',
    },
    {
      src: '/assets/aistudio/MINI_OWNERS__CLUB_COLLECTION_BY_REPRESENT__9b7c5e4f.jpg',
      alt: 'Xapic Lilac Lounge Capsule — Girls Capsule',
      caption: 'Girls Capsule',
      cat: 'girls' as const,
      objectPosition: 'object-center',
    },
    {
      src: '/assets/aistudio/download__7__b9712675.jpg',
      alt: 'Xapic Olive Utility Cotton Set — Atelier Craft',
      caption: 'Atelier Craft',
      cat: 'all' as const,
      objectPosition: 'object-top',
    },
  ];

  return (
    <div className="w-full text-[#141413] bg-[#FAFAF8] border-t border-[#E6E3DC]">
      {/* THE MAISON & MASTER CRAFTSMANSHIP (Romona Keveža Editorial Monograph) */}
      <section
        id="approach"
        className="max-w-[1440px] mx-auto px-4 sm:px-8 lg:px-12 py-14 sm:py-28"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-12 lg:gap-16 pb-12 sm:pb-16 border-b border-[#E6E3DC] items-end">
          <div className="lg:col-span-6">
            <p className="text-[11px] sm:text-xs font-medium tracking-[0.14em] text-[#9A7B4F] mb-3">
              The Tiruppur Atelier
              <span aria-hidden="true" className="mx-2 text-[#C8C3B8]">
                ·
              </span>
              Master Craftsmanship
            </p>
            <h2 className="maison-serif text-3xl sm:text-5xl font-normal leading-[1.1] text-[#141413] mb-4 sm:mb-5">
              Our Approach to Timeless Tailoring
            </h2>
            <p className="text-sm sm:text-[15px] leading-relaxed text-[#4A4741] max-w-xl">
              At Xapic Kids Store, we unite clean architectural silhouettes with pure 220 GSM
              Tiruppur combed cotton to craft everyday essentials that breathe effortlessly, wash
              softly, and endure far beyond a single season.
            </p>
          </div>

          <div className="lg:col-span-6 flex flex-col sm:flex-row sm:items-center lg:justify-end gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenClubModal}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-6 sm:px-7 py-3.5 bg-[#141413] text-[#FAFAF8] text-xs font-medium tracking-[0.06em] hover:bg-[#2C2B28] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              <span>{isClubMember ? 'XAPIC Club Active (15% Off)' : 'Join XAPIC Club (15% Off)'}</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={onExploreCollection}
              className="w-full sm:w-auto inline-flex items-center justify-center px-6 py-3.5 border border-[#141413] text-[#141413] hover:bg-[#141413] hover:text-[#FAFAF8] text-xs font-medium tracking-[0.06em] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Full Catalog
            </button>
          </div>
        </div>

        {/* Craftsmanship Pillars */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8 lg:gap-12 py-10 sm:py-12 border-b border-[#E6E3DC]">
          {ATELIER_PILLARS.map((pillar) => (
            <div key={pillar.index} className="space-y-2">
              <span className="text-xs font-medium tabular-nums text-[#9A7B4F] block">
                {pillar.index}
              </span>
              <h3 className="maison-serif text-2xl font-normal text-[#141413]">
                {pillar.title}
              </h3>
              <p className="text-xs sm:text-[13.5px] leading-relaxed text-[#66635C]">
                {pillar.description}
              </p>
            </div>
          ))}
        </div>

        {/* Staggered 4-Portrait Editorial Gallery */}
        <div className="pt-10 sm:pt-14 grid grid-cols-2 md:grid-cols-4 gap-3.5 sm:gap-7 items-start">
          {approachPhotos.map((photo, idx) => (
            <button
              key={photo.alt}
              type="button"
              onClick={() => handleSelectEdit(photo.cat)}
              className={`group flex flex-col text-left cursor-pointer ${
                idx === 1 || idx === 3 ? 'mt-4 sm:mt-6 md:mt-12' : ''
              }`}
            >
              <div className="w-full bg-[#F3F2EE] border border-[#E6E3DC] overflow-hidden aspect-[3/4] mb-2.5 sm:mb-3">
                <img
                  src={photo.src}
                  alt={photo.alt}
                  referrerPolicy="no-referrer"
                  className={`w-full h-full object-cover ${photo.objectPosition} transition-transform duration-500 ease-out group-hover:scale-[1.04]`}
                />
              </div>
              <span className="text-xs text-[#66635C] group-hover:text-[#9A7B4F] transition-colors">
                {photo.caption}
              </span>
            </button>
          ))}
        </div>
      </section>
    </div>
  );
};
