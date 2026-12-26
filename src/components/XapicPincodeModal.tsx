import React, { useState } from 'react';
import { X, Check } from 'lucide-react';
import { checkDeliveryPincode, DeliveryCheckResult } from '../data/productEnricher';

interface XapicPincodeModalProps {
  isOpen: boolean;
  onClose: () => void;
  currentPincode: string;
  currentCity: string;
  onSelectLocation: (pincode: string, city: string) => void;
}

export const XapicPincodeModal: React.FC<XapicPincodeModalProps> = ({
  isOpen,
  onClose,
  currentPincode,
  onSelectLocation,
}) => {
  const [inputPincode, setInputPincode] = useState(currentPincode);
  const [result, setResult] = useState<DeliveryCheckResult | null>(null);

  if (!isOpen) return null;

  const popularCities = [
    { city: 'Chennai', pin: '600001' },
    { city: 'Coimbatore', pin: '641001' },
    { city: 'Tiruppur', pin: '641604' },
    { city: 'Bengaluru', pin: '560001' },
    { city: 'Hyderabad', pin: '500001' },
    { city: 'Mumbai', pin: '400001' },
    { city: 'Delhi NCR', pin: '110001' },
  ];

  const handleCheck = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputPincode || inputPincode.length < 6) return;
    const res = checkDeliveryPincode(inputPincode);
    setResult(res);
    if (res.isDeliverable) {
      onSelectLocation(inputPincode, res.city);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4">
      <div className="fixed inset-0 drawer-backdrop" onClick={onClose} />

      <div className="relative bg-[#FAFAF8] text-[#141413] border border-[#E6E3DC] max-w-md w-full overflow-hidden shadow-2xl z-10 text-left">
        <div className="p-6 sm:p-7 border-b border-[#E6E3DC] bg-white flex items-center justify-between">
          <div>
            <p className="text-xs font-medium tracking-[0.14em] text-[#9A7B4F]">
              Dispatch Destination
            </p>
            <h3 className="maison-serif font-normal leading-tight text-2xl sm:text-3xl text-[#141413] mt-1">
              Delivery Location
            </h3>
          </div>
          <button
            onClick={onClose}
            className="w-9 h-9 flex items-center justify-center border border-[#E6E3DC] bg-[#FAFAF8] text-[#66635C] hover:text-[#141413] hover:border-[#141413] cursor-pointer transition-colors"
            aria-label="Close"
          >
            <X className="w-4 h-4 stroke-[1.5]" />
          </button>
        </div>

        <div className="p-6 sm:p-7 space-y-5">
          <form onSubmit={handleCheck} className="flex gap-2">
            <input
              type="text"
              maxLength={6}
              placeholder="Enter 6-digit PIN"
              value={inputPincode}
              onChange={(e) => {
                setInputPincode(e.target.value.replace(/\D/g, ''));
                setResult(null);
              }}
              className="flex-1 h-11 px-4 bg-white border border-[#D8D4CA] text-sm text-[#141413] placeholder:text-[#8E8A80] focus:outline-none focus:border-[#141413] tabular-nums"
            />
            <button
              type="submit"
              className="h-11 px-5 bg-[#141413] hover:bg-[#2C2B28] text-[#FAFAF8] text-xs font-medium tracking-[0.08em] cursor-pointer transition-colors"
            >
              Verify
            </button>
          </form>

          {result && (
            <div className="p-3.5 border border-[#E6E3DC] bg-white text-xs flex items-start gap-2.5">
              <Check className="w-4 h-4 text-[#9A7B4F] mt-0.5 shrink-0" />
              <div>
                <p className="font-medium text-[#141413]">
                  {result.isDeliverable
                    ? `Express Dispatch to ${result.city}, ${result.state} (${inputPincode})`
                    : `Standard Dispatch to ${result.city}`}
                </p>
                <p className="text-[11px] text-[#66635C] mt-0.5">
                  {result.deliveryDateText} · {result.carrier}
                </p>
              </div>
            </div>
          )}

          <div>
            <p className="text-xs font-medium tracking-[0.08em] text-[#66635C] mb-3">
              Frequent Destinations
            </p>
            <div className="grid grid-cols-2 gap-2">
              {popularCities.map((item) => (
                <button
                  key={item.pin}
                  onClick={() => {
                    setInputPincode(item.pin);
                    onSelectLocation(item.pin, item.city);
                    onClose();
                  }}
                  className={`p-3 border text-left text-xs transition-colors cursor-pointer flex items-center justify-between ${
                    currentPincode === item.pin
                      ? 'border-[#141413] bg-[#141413] text-[#FAFAF8] font-medium'
                      : 'border-[#E6E3DC] bg-white hover:border-[#141413] text-[#141413]'
                  }`}
                >
                  <div>
                    <span className="block font-medium">{item.city}</span>
                    <span
                      className={`text-[11px] tabular-nums ${
                        currentPincode === item.pin ? 'text-[#C5B08B]' : 'text-[#66635C]'
                      }`}
                    >
                      {item.pin}
                    </span>
                  </div>
                  {currentPincode === item.pin && (
                    <Check className="w-3.5 h-3.5 shrink-0 text-[#C5B08B]" />
                  )}
                </button>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-[#E6E3DC] flex items-center justify-between text-xs text-[#66635C]">
            <span>Tiruppur Central Looms</span>
            <span className="text-[#9A7B4F] font-medium">Pan-India Dispatch</span>
          </div>
        </div>
      </div>
    </div>
  );
};
