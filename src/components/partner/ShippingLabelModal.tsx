import React from 'react';
import { X, Printer, Download, CheckCircle2, ShieldCheck, QrCode } from 'lucide-react';
import { VendorOrder } from '../../types';

interface ShippingLabelModalProps {
  order: VendorOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onConfirmPrint: () => void;
}

export const ShippingLabelModal: React.FC<ShippingLabelModalProps> = ({
  order,
  isOpen,
  onClose,
  onConfirmPrint
}) => {
  if (!isOpen || !order) return null;

  const handlePrint = () => {
    onConfirmPrint();
    window.print();
  };

  // Generate simulated barcode stripes
  const barcodePattern = [3, 1, 2, 4, 1, 2, 3, 1, 4, 2, 1, 3, 2, 1, 3, 4, 1, 2, 3, 1, 2, 4, 2, 1, 3, 1, 2, 4, 1, 3];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-[#111111]/60 backdrop-blur-xs transition-opacity" 
        onClick={onClose} 
      />

      {/* Modal Dialog */}
      <div className="relative w-full max-w-lg bg-white rounded-none shadow-none border border-[#dcdcdc] overflow-hidden z-10 animate-in zoom-in-95 duration-200">
        
        {/* Modal Toolbar */}
        <div className="p-4 border-b border-[#dcdcdc] bg-[#f5f5f5] flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="font-bold text-xs text-[#111111]">Airway Bill (AWB) Thermal Label</span>
            <span className="text-[10px] bg-[#f5f5f5] text-[#000e8a] px-2 py-0.5 rounded font-mono font-bold">
              {order.shippingCarrier}
            </span>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#8a8a8a] hover:text-[#5e5e5e] rounded-none hover:bg-slate-200/60 transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Printable Label Canvas */}
        <div className="p-6 bg-[#f5f5f5] overflow-y-auto max-h-[75vh]">
          
          <div className="bg-white border-2 border-slate-900 p-5 rounded-none font-sans text-[#111111] shadow-none space-y-4">
            
            {/* Header: Carrier & Routing */}
            <div className="border-b-2 border-slate-900 pb-3 flex items-center justify-between">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-extrabold text-lg tracking-wider font-serif">BLUEDART</span>
                  <span className="text-[10px] bg-[#111111] text-white font-mono px-1.5 py-0.5 font-bold">
                    AIR EXPRESS
                  </span>
                </div>
                <p className="text-[9px] font-mono tracking-widest uppercase text-[#5e5e5e]">
                  DOMESTIC PRIORITY PARCEL &bull; TIRUPPUR HUB
                </p>
              </div>

              <div className="text-right">
                <span className="font-mono text-xl font-extrabold tracking-widest text-[#111111]">
                  CJB-IXM
                </span>
                <p className="text-[9px] font-mono text-[#5e5e5e]">ROUTING CODE: 641-01</p>
              </div>
            </div>

            {/* Simulated Barcode */}
            <div className="py-2 text-center border-b-2 border-slate-900 space-y-1">
              <div className="flex justify-center items-end h-14 gap-0.5 px-4 overflow-hidden">
                {barcodePattern.map((width, idx) => (
                  <div
                    key={idx}
                    className="bg-[#111111] h-full"
                    style={{ width: `${width * 2}px` }}
                  />
                ))}
              </div>
              <p className="font-mono text-xs font-bold tracking-widest">
                *{order.trackingNumber}*
              </p>
            </div>

            {/* Consignee (Deliver to) */}
            <div className="border-b-2 border-slate-900 pb-3 space-y-1 text-xs">
              <span className="font-bold text-[10px] uppercase tracking-wider text-[#5e5e5e] block">
                Deliver To (Consignee):
              </span>
              <p className="font-bold text-sm text-[#111111]">{order.customerName}</p>
              <p className="leading-tight text-[#5e5e5e]">
                {order.address}, {order.city}, {order.state}
              </p>
              <p className="font-mono font-bold text-sm text-[#111111] pt-0.5">
                PIN CODE: {order.pincode}
              </p>
              <p className="font-mono text-xs text-[#5e5e5e]">Phone: {order.phone}</p>
            </div>

            {/* Shipper (Consignor) */}
            <div className="border-b-2 border-slate-900 pb-3 space-y-0.5 text-[11px] text-[#5e5e5e]">
              <span className="font-bold text-[9px] uppercase tracking-wider text-[#8a8a8a] block">
                Shipped From (Vendor / Mill Direct):
              </span>
              <p className="font-bold text-[#111111]">XAPIC Apparels Private Limited (#XP-882)</p>
              <p>SF No. 248/2, Cotton Blossom Ave, Kangeyam Rd, Tiruppur, TN - 641604</p>
              <p className="font-mono text-[10px]">GSTIN: 33AAECX8821N1ZM &bull; Ph: +91 421 2478890</p>
            </div>

            {/* Package & Payment Details */}
            <div className="grid grid-cols-3 gap-2 border-b-2 border-slate-900 pb-3 text-center font-mono text-xs">
              <div className="border-r border-[#dcdcdc] pr-2">
                <span className="text-[9px] text-[#5e5e5e] block uppercase">Weight</span>
                <span className="font-bold">{order.packageWeight}</span>
              </div>
              <div className="border-r border-[#dcdcdc] pr-2">
                <span className="text-[9px] text-[#5e5e5e] block uppercase">Payment</span>
                <span className="font-bold text-[#000e8a] uppercase">{order.paymentMethod}</span>
              </div>
              <div>
                <span className="text-[9px] text-[#5e5e5e] block uppercase">Order Value</span>
                <span className="font-bold">₹{order.totalAmount}</span>
              </div>
            </div>

            {/* Garments Manifest */}
            <div className="space-y-1 text-[10px]">
              <span className="font-bold uppercase tracking-wider text-[#8a8a8a] block">
                Item Manifest:
              </span>
              {order.items.map((i, idx) => (
                <div key={idx} className="flex justify-between border-b border-dashed border-[#dcdcdc] py-0.5">
                  <span className="truncate pr-2 font-medium">{i.title} ({i.size})</span>
                  <span className="font-mono shrink-0">{i.qty} pc &bull; ₹{i.price * i.qty}</span>
                </div>
              ))}
            </div>

            {/* Bottom Security Seals */}
            <div className="pt-1 flex items-center justify-between text-[9px] text-[#8a8a8a] font-mono">
              <span>ORDER: {order.id}</span>
              <span>100% ORGANIC COTTON &bull; TIRUPPUR</span>
            </div>

          </div>

        </div>

        {/* Modal Actions */}
        <div className="p-4 bg-white border-t border-[#dcdcdc] flex items-center justify-end gap-3">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-[#f5f5f5] hover:bg-slate-200 text-[#5e5e5e] text-xs font-semibold rounded-none transition-colors"
          >
            Close
          </button>
          <button
            onClick={handlePrint}
            className="px-5 py-2 bg-[#111111] hover:bg-[#000e8a] text-white text-xs font-semibold rounded-none shadow-none transition-colors flex items-center gap-1.5"
          >
            <Printer size={14} />
            <span>Print Label (Thermal 4x6)</span>
          </button>
        </div>

      </div>
    </div>
  );
};
