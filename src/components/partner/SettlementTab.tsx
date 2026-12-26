import React from 'react';
import { 
  CreditCard, 
  IndianRupee, 
  Building2, 
  Download, 
  CheckCircle2, 
  Clock, 
  FileText, 
  ShieldCheck, 
  ArrowUpRight,
  HelpCircle
} from 'lucide-react';
import { initialPayoutRecords } from '../../data/vendorData';

interface SettlementTabProps {
  onShowToast: (msg: string) => void;
}

export const SettlementTab: React.FC<SettlementTabProps> = ({ onShowToast }) => {
  const downloadGstSummary = (payoutId: string) => {
    onShowToast(`Downloading GST-compliant remittance invoice for ${payoutId}...`);
    setTimeout(() => {
      onShowToast('Remittance certificate saved to your downloads.');
      window.print();
    }, 800);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner: Next Scheduled Payout */}
      <div className="bg-[#111111] text-white p-6 sm:p-8 border border-[#111111] relative overflow-hidden">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Left: Amount & Cycle */}
          <div className="lg:col-span-7 space-y-4">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/10 border border-white/20 text-xs font-semibold text-[#000e8a] uppercase tracking-[0.12em]">
              <span>Next Weekly Payout Cycle: Friday, 26 Sep 2026</span>
            </div>

            <div>
              <p className="text-xs text-white/65 font-medium uppercase tracking-[0.12em]">
                Estimated Net Disbursement
              </p>
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-mono font-bold text-white tracking-tight mt-1">
                ₹3,12,000<span className="text-lg font-normal text-white/60">.00</span>
              </h2>
            </div>

            <p className="text-xs text-white/75 max-w-lg leading-relaxed">
              Auto-settled directly to your verified Tiruppur SME corporate current account after deduction of standard 8% platform fee, GST and 1% TDS.
            </p>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <button
                onClick={() => downloadGstSummary('CYCLE-2026-W38')}
                className="px-5 py-2.5 bg-[#000e8a] hover:bg-white hover:text-[#111111] text-white text-xs font-semibold uppercase tracking-[0.1em] transition-colors flex items-center gap-2 cursor-pointer"
              >
                <Download size={14} />
                <span>Download Projected GST Invoice</span>
              </button>
              <button
                onClick={() => onShowToast('Bank ledger is synced via HDFC Tiruppur Corporate API.')}
                className="px-4 py-2.5 bg-white/10 hover:bg-white/20 text-white text-xs font-medium border border-white/25 transition-colors cursor-pointer"
              >
                View Remittance Ledger
              </button>
            </div>
          </div>

          {/* Right: Linked Bank Account Details */}
          <div className="lg:col-span-5 bg-white/5 border border-white/15 p-5 space-y-3.5 text-xs text-white/80">
            <div className="flex items-center justify-between pb-3 border-b border-white/15">
              <div className="flex items-center gap-2 font-bold text-white">
                <Building2 size={16} className="text-[#000e8a]" />
                <span>Verified Remittance Account</span>
              </div>
              <span className="text-[10px] bg-[#000e8a] text-white px-2 py-0.5 font-bold uppercase tracking-[0.1em]">
                ACTIVE
              </span>
            </div>

            <div className="space-y-1.5 font-mono">
              <div className="flex justify-between">
                <span className="text-white/60 font-sans">Bank:</span>
                <span className="text-white font-bold">HDFC Bank Limited</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60 font-sans">Branch:</span>
                <span className="text-white">Tiruppur SME Main Branch</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60 font-sans">Account No:</span>
                <span className="text-[#f0f1f3] font-bold tracking-wider">•••• •••• 4092</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60 font-sans">IFSC Code:</span>
                <span className="text-white">HDFC0001882</span>
              </div>
              <div className="flex justify-between">
                <span className="text-white/60 font-sans">Beneficiary:</span>
                <span className="text-white font-sans font-medium text-[11px] truncate">
                  XAPIC Apparels Pvt Ltd
                </span>
              </div>
            </div>

            <p className="text-[10px] text-white/60 pt-2 flex items-center gap-1.5 border-t border-white/15">
              <ShieldCheck size={13} className="text-[#000e8a]" />
              <span>Direct RTGS / NEFT Clearance &bull; RBI Regulated</span>
            </p>
          </div>
        </div>
      </div>

      {/* Financial Ledger Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 border border-[#dcdcdc]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5e5e5e] mb-1">Gross Sales (Month)</p>
          <p className="text-2xl font-bold font-mono text-[#111111]">₹18,42,500</p>
          <p className="text-[11px] text-[#5e5e5e] mt-1">2,840 garments delivered</p>
        </div>

        <div className="bg-white p-5 border border-[#dcdcdc]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5e5e5e] mb-1">Platform Fee (8%)</p>
          <p className="text-2xl font-bold font-mono text-[#000e8a]">-₹1,47,400</p>
          <p className="text-[11px] text-[#5e5e5e] mt-1">Order hosting &amp; gateway</p>
        </div>

        <div className="bg-white p-5 border border-[#dcdcdc]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5e5e5e] mb-1">GST &amp; TDS (19% on fee)</p>
          <p className="text-2xl font-bold font-mono text-[#000e8a]">-₹44,957</p>
          <p className="text-[11px] text-[#5e5e5e] mt-1">GSTIN: 33AAECX8821N1ZM</p>
        </div>

        <div className="bg-[#f5f5f5] p-5 border border-[#dcdcdc]">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5e5e5e] mb-1">Net Settled to Bank</p>
          <p className="text-2xl font-bold font-mono text-[#111111]">₹16,50,143</p>
          <p className="text-[11px] text-[#5e5e5e] mt-1">100% on-time clearance</p>
        </div>
      </div>

      {/* Payout History Data Table */}
      <div className="bg-white border border-[#dcdcdc] overflow-hidden">
        <div className="p-5 border-b border-[#dcdcdc] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-bold text-[#111111] text-sm">Settlement &amp; Remittance History</h3>
            <p className="text-xs text-[#5e5e5e]">Weekly bank transfer logs with downloadable tax invoices</p>
          </div>
          <button
            onClick={() => onShowToast('Exporting complete financial statement for FY 2026-27...')}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-[#f5f5f5] hover:bg-[#111111] hover:text-white text-[#111111] border border-[#dcdcdc] text-xs font-semibold transition-colors self-start sm:self-auto cursor-pointer"
          >
            <Download size={13} />
            <span>Download Annual Report</span>
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#f5f5f5] border-b border-[#dcdcdc] text-[#5e5e5e] font-semibold uppercase tracking-wider text-[11px]">
              <tr>
                <th className="py-3.5 px-4">Cycle ID</th>
                <th className="py-3.5 px-4">Settlement Window</th>
                <th className="py-3.5 px-4">Gross Revenue</th>
                <th className="py-3.5 px-4">Platform Fee (8%)</th>
                <th className="py-3.5 px-4">GST (18%) &amp; TDS (1%)</th>
                <th className="py-3.5 px-4">Net Settled</th>
                <th className="py-3.5 px-4">Status &amp; UTR</th>
                <th className="py-3.5 px-4 text-right">Tax Invoice</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#dcdcdc]">
              {initialPayoutRecords.map((item) => {
                const isScheduled = item.status === 'scheduled';
                return (
                  <tr key={item.id} className="hover:bg-[#f5f5f5]/70 transition-colors">
                    <td className="py-4 px-4 font-mono font-bold text-[#111111]">
                      {item.id}
                    </td>
                    <td className="py-4 px-4 text-[#111111]">
                      <p className="font-medium">{item.cyclePeriod}</p>
                      <p className="text-[10px] text-[#5e5e5e] font-mono">Released: {item.payoutDate}</p>
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-[#111111]">
                      ₹{item.grossAmount.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono text-[#5e5e5e]">
                      -₹{item.platformFee.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono text-[#5e5e5e]">
                      -₹{(item.gstOnFee + item.tds).toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4 font-mono font-bold text-[#111111] text-sm">
                      ₹{item.netSettled.toLocaleString('en-IN')}
                    </td>
                    <td className="py-4 px-4">
                      {isScheduled ? (
                        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[#000e8a]/60 text-[11px] font-semibold bg-[#000e8a]/15 text-[#111111]">
                          <Clock size={12} className="text-[#000e8a]" />
                          <span>Friday Release</span>
                        </span>
                      ) : (
                        <div>
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 border border-[#dcdcdc] text-[11px] font-semibold bg-[#f5f5f5] text-[#111111]">
                            <CheckCircle2 size={12} className="text-[#000e8a]" />
                            <span>Paid</span>
                          </span>
                          <p className="text-[10px] font-mono text-[#5e5e5e] mt-0.5">{item.utrNumber}</p>
                        </div>
                      )}
                    </td>
                    <td className="py-4 px-4 text-right">
                      <button
                        onClick={() => downloadGstSummary(item.id)}
                        className="px-2.5 py-1.5 bg-white hover:bg-[#111111] hover:text-white border border-[#dcdcdc] text-[#111111] text-xs font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <FileText size={12} />
                        <span>GST PDF</span>
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
