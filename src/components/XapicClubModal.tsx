import React from 'react';
import { X, ArrowRight } from 'lucide-react';

interface XapicClubModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyClubCoupon: () => void;
  isClubActive: boolean;
}

export const XapicClubModal: React.FC<XapicClubModalProps> = ({
  isOpen,
  onClose,
  onApplyClubCoupon,
  isClubActive,
}) => {
  if (!isOpen) return null;

  const perks = [
    {
      title: 'Private 15% Atelier Privilege',
      desc: 'Automatic savings applied to every combed cotton silhouette direct from Tiruppur looms.',
    },
    {
      title: 'Complimentary Express Dispatch',
      desc: 'Zero shipping fees across 19,000+ Indian postal codes with priority tracking.',
    },
    {
      title: 'Early Seasonal Access',
      desc: 'Preview seasonal collections and small-batch fabric runs 24 hours ahead of public release.',
    },
    {
      title: 'Automatic Code DWL40',
      desc: 'Your privilege code activates directly inside your shopping bag at checkout.',
    },
  ];

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-[#FAFAF8] text-[#141413] border border-[#E6E3DC] max-w-lg w-full overflow-hidden shadow-2xl z-10 text-left">
        {/* Obsidian Couture Header */}
        <div className="bg-[#141413] text-[#FAFAF8] p-7 sm:p-9 relative">
          <button
            onClick={onClose}
            className="absolute top-5 right-5 w-9 h-9 flex items-center justify-center border border-white/25 text-[#FAFAF8] hover:bg-[#FAFAF8] hover:text-[#141413] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>

          <p className="text-xs font-medium tracking-[0.16em] text-[#C5B08B]">
            Private Atelier Membership
          </p>
          <h2 className="maison-serif font-normal leading-[1.08] text-3xl sm:text-4xl text-[#FAFAF8] mt-2">
            XAPIC Privilege
          </h2>
          <p className="text-xs sm:text-sm text-[#D6D3CB] max-w-sm mt-3 leading-relaxed">
            Direct loom privileges, complimentary express shipping, and early seasonal previews.
          </p>
        </div>

        {/* Perks List */}
        <div className="p-7 sm:p-9 space-y-6 bg-[#FAFAF8]">
          <div className="divide-y divide-[#E6E3DC]">
            {perks.map((perk, idx) => (
              <div key={perk.title} className="py-4 first:pt-0 last:pb-0 flex items-start gap-3.5">
                <span className="text-xs font-medium text-[#9A7B4F] tabular-nums mt-0.5">
                  0{idx + 1}.
                </span>
                <div>
                  <h4 className="maison-serif text-xl text-[#141413]">{perk.title}</h4>
                  <p className="text-xs text-[#66635C] mt-1 leading-relaxed">{perk.desc}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="pt-2">
            <button
              onClick={() => {
                onApplyClubCoupon();
                onClose();
              }}
              className="w-full h-12 px-6 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.08em] transition-colors flex items-center justify-between cursor-pointer"
            >
              <span>
                {isClubActive ? 'Membership Active (DWL40 Applied)' : 'Activate Membership — Free'}
              </span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
