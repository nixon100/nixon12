import React, { useState, useMemo } from 'react';
import { 
  Search, 
  Truck, 
  FileText, 
  CheckCircle2, 
  RotateCcw, 
  Clock, 
  MapPin, 
  Phone, 
  Calendar, 
  PackageCheck,
  Printer,
  ChevronRight,
  ExternalLink
} from 'lucide-react';
import { VendorOrder, OrderFulfillmentStatus } from '../../types';

interface OrdersShipmentsTabProps {
  orders: VendorOrder[];
  onUpdateOrderStatus: (orderId: string, status: OrderFulfillmentStatus) => void;
  onOpenShippingLabel: (order: VendorOrder) => void;
}

export const OrdersShipmentsTab: React.FC<OrdersShipmentsTabProps> = ({
  orders,
  onUpdateOrderStatus,
  onOpenShippingLabel
}) => {
  const [activeStatusTab, setActiveStatusTab] = useState<'all' | OrderFulfillmentStatus>('all');
  const [searchOrder, setSearchOrder] = useState('');

  // Tab counts
  const countAll = orders.length;
  const countPending = orders.filter(o => o.status === 'pending').length;
  const countInTransit = orders.filter(o => o.status === 'in_transit').length;
  const countDelivered = orders.filter(o => o.status === 'delivered').length;
  const countReturned = orders.filter(o => o.status === 'returned').length;

  // Filtered Orders
  const filteredOrders = useMemo(() => {
    return orders.filter(o => {
      const matchStatus = activeStatusTab === 'all' || o.status === activeStatusTab;
      const q = searchOrder.toLowerCase().trim();
      const matchSearch = !q ||
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q) ||
        o.trackingNumber.toLowerCase().includes(q) ||
        o.items.some(i => i.title.toLowerCase().includes(q) || i.sku.toLowerCase().includes(q));

      return matchStatus && matchSearch;
    });
  }, [orders, activeStatusTab, searchOrder]);

  return (
    <div className="space-y-5">
      
      {/* Status Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#dcdcdc] pb-3">
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 sm:pb-0">
          <button
            onClick={() => setActiveStatusTab('all')}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all ${
              activeStatusTab === 'all'
                ? 'bg-[#111111] text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            All Orders ({countAll})
          </button>

          <button
            onClick={() => setActiveStatusTab('pending')}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeStatusTab === 'pending'
                ? 'bg-amber-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            <Clock size={13} className={activeStatusTab === 'pending' ? 'text-white' : 'text-amber-500'} />
            <span>Pending Dispatch ({countPending})</span>
          </button>

          <button
            onClick={() => setActiveStatusTab('in_transit')}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeStatusTab === 'in_transit'
                ? 'bg-blue-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            <Truck size={13} className={activeStatusTab === 'in_transit' ? 'text-white' : 'text-blue-500'} />
            <span>In-Transit ({countInTransit})</span>
          </button>

          <button
            onClick={() => setActiveStatusTab('delivered')}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeStatusTab === 'delivered'
                ? 'bg-emerald-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            <CheckCircle2 size={13} className={activeStatusTab === 'delivered' ? 'text-white' : 'text-emerald-500'} />
            <span>Delivered ({countDelivered})</span>
          </button>

          <button
            onClick={() => setActiveStatusTab('returned')}
            className={`px-3.5 py-1.5 rounded-none text-xs font-semibold transition-all flex items-center gap-1.5 ${
              activeStatusTab === 'returned'
                ? 'bg-rose-600 text-white shadow-none'
                : 'bg-white text-[#5e5e5e] hover:bg-[#f5f5f5] border border-[#dcdcdc]'
            }`}
          >
            <RotateCcw size={13} className={activeStatusTab === 'returned' ? 'text-white' : 'text-rose-500'} />
            <span>Returns ({countReturned})</span>
          </button>
        </div>

        {/* Carrier Sync Status */}
        <div className="flex items-center gap-2 text-xs text-[#5e5e5e] bg-white px-3 py-1.5 rounded-none border border-[#dcdcdc]">
          <span className="w-2 h-2 bg-[#000e8a]" />
          <span className="font-medium text-[#5e5e5e]">BlueDart Tiruppur SME API:</span>
          <span className="font-mono text-[#111111] font-bold">Connected</span>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="bg-white p-3.5 rounded-none border border-[#dcdcdc] shadow-none flex items-center justify-between gap-4">
        <div className="relative w-full sm:w-80">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-[#8a8a8a]" />
          <input
            type="text"
            placeholder="Search Order ID, Parent name, City, Tracking AWB..."
            value={searchOrder}
            onChange={(e) => setSearchOrder(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs bg-[#f5f5f5] border border-[#dcdcdc] rounded-none focus:outline-none focus:border-slate-800"
          />
        </div>
        <span className="text-xs text-[#5e5e5e] font-mono">
          {filteredOrders.length} Orders matching
        </span>
      </div>

      {/* Orders Cards Stream */}
      <div className="space-y-4">
        {filteredOrders.length === 0 ? (
          <div className="bg-white rounded-none border border-[#dcdcdc] p-12 text-center text-[#8a8a8a]">
            <Truck size={32} className="mx-auto mb-2 text-slate-300" />
            <p className="font-semibold text-[#5e5e5e] text-sm">No orders found</p>
            <p className="text-xs text-[#5e5e5e] mt-1">Try resetting the filter status or search term.</p>
          </div>
        ) : (
          filteredOrders.map((order) => {
            const isPending = order.status === 'pending';
            const isInTransit = order.status === 'in_transit';
            const isDelivered = order.status === 'delivered';
            const isReturned = order.status === 'returned';

            return (
              <div
                key={order.id}
                className="bg-white rounded-none border border-[#dcdcdc] shadow-none overflow-hidden hover:border-[#dcdcdc] transition-all"
              >
                {/* Order Top Bar */}
                <div className="p-4 bg-[#f5f5f5] border-b border-[#dcdcdc] flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap items-center gap-3">
                    <span className="font-mono text-sm font-bold text-[#111111]">{order.id}</span>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs text-[#5e5e5e] flex items-center gap-1 font-mono">
                      <Calendar size={12} className="text-[#8a8a8a]" />
                      {order.date} at {order.time}
                    </span>
                    <span className="text-slate-300">|</span>
                    <span className="text-xs text-[#5e5e5e]">
                      Carrier: <strong className="text-[#111111]">{order.shippingCarrier}</strong>
                    </span>
                  </div>

                  <div className="flex items-center gap-2">
                    {/* Status Pill */}
                    <span
                      className={`text-xs font-semibold px-3 py-1 rounded-full flex items-center gap-1.5 ${
                        isPending
                          ? 'bg-amber-100 text-amber-800'
                          : isInTransit
                          ? 'bg-blue-100 text-blue-800'
                          : isDelivered
                          ? 'bg-[#f5f5f5] text-emerald-800'
                          : 'bg-rose-100 text-rose-800'
                      }`}
                    >
                      <span className={`w-1.5 h-1.5 rounded-full ${
                        isPending ? 'bg-[#000e8a]' : isInTransit ? 'bg-[#111111]' : isDelivered ? 'bg-[#111111]' : 'bg-[#000e8a]'
                      }`} />
                      {isPending
                        ? 'Pending Dispatch (Tiruppur)'
                        : isInTransit
                        ? 'In-Transit (BlueDart Air)'
                        : isDelivered
                        ? 'Delivered to Parent'
                        : 'Returned to Hub'}
                    </span>
                  </div>
                </div>

                {/* Order Body */}
                <div className="p-5 grid grid-cols-1 md:grid-cols-12 gap-6">
                  
                  {/* Left: Garments Manifest (7 cols) */}
                  <div className="md:col-span-7 space-y-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#8a8a8a]">
                      Garments in Shipment ({order.items.reduce((acc, i) => acc + i.qty, 0)} pcs)
                    </p>

                    <div className="space-y-2.5">
                      {order.items.map((item, idx) => (
                        <div key={idx} className="flex items-center gap-3 p-2.5 bg-[#f5f5f5] rounded-none border border-[#dcdcdc]">
                          <img
                            src={item.image}
                            alt={item.title}
                            className="w-12 h-15 object-cover object-top rounded-none border border-[#dcdcdc] shrink-0"
                          />
                          <div className="flex-1 min-w-0">
                            <p className="font-semibold text-xs text-[#111111] truncate">{item.title}</p>
                            <p className="text-[11px] text-[#5e5e5e] font-mono mt-0.5">{item.fabric}</p>
                            <div className="flex items-center gap-2 mt-1 text-xs">
                              <span className="font-mono bg-white px-2 py-0.5 rounded border border-[#dcdcdc] text-[#111111] font-semibold">
                                Size: {item.size}
                              </span>
                              <span className="text-[#5e5e5e] font-mono">Qty: <strong>{item.qty}</strong></span>
                            </div>
                          </div>
                          <div className="text-right shrink-0">
                            <p className="font-mono text-xs font-bold text-[#111111]">₹{item.price * item.qty}</p>
                            <span className="text-[10px] text-[#8a8a8a] font-mono">{item.sku}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Middle: Customer & Destination Address (5 cols) */}
                  <div className="md:col-span-5 flex flex-col justify-between space-y-4 border-t md:border-t-0 md:border-l border-[#dcdcdc] md:pl-6 pt-4 md:pt-0">
                    <div className="space-y-2">
                      <p className="text-[11px] font-bold uppercase tracking-wider text-[#8a8a8a]">
                        Consignee Details
                      </p>
                      
                      <div className="text-xs space-y-1">
                        <p className="font-bold text-[#111111] text-sm">{order.customerName}</p>
                        <p className="text-[#5e5e5e] flex items-start gap-1.5 leading-relaxed">
                          <MapPin size={13} className="text-[#8a8a8a] mt-0.5 shrink-0" />
                          <span>{order.address}, {order.city}, {order.state} - {order.pincode}</span>
                        </p>
                        <p className="text-[#5e5e5e] flex items-center gap-1.5 font-mono pt-1">
                          <Phone size={13} className="text-[#8a8a8a] shrink-0" />
                          <span>{order.phone}</span>
                        </p>
                      </div>

                      <div className="pt-2 flex items-center gap-3 text-xs">
                        <span className="text-[#5e5e5e]">Payment:</span>
                        <span className="font-semibold uppercase font-mono px-2 py-0.5 bg-[#f5f5f5] rounded text-[#111111]">
                          {order.paymentMethod}
                        </span>
                        <span className="text-slate-300">&bull;</span>
                        <span className="font-mono font-bold text-[#111111] text-sm">
                          ₹{order.totalAmount}
                        </span>
                      </div>
                    </div>

                    {/* Dispatch & Label Actions */}
                    <div className="pt-3 border-t border-[#dcdcdc] flex flex-wrap items-center justify-between gap-2">
                      {/* Shipping Label Trigger */}
                      <button
                        onClick={() => onOpenShippingLabel(order)}
                        className="px-3 py-1.5 bg-white hover:bg-[#f5f5f5] border border-[#dcdcdc] text-[#111111] text-xs font-semibold rounded-none shadow-none transition-colors flex items-center gap-1.5"
                      >
                        <Printer size={13} className="text-[#5e5e5e]" />
                        <span>Print BlueDart Label</span>
                      </button>

                      {/* State Transitions */}
                      {isPending && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'in_transit')}
                          className="px-3.5 py-1.5 bg-[#111111] hover:bg-[#000e8a] text-white text-xs font-semibold rounded-none shadow-none transition-colors flex items-center gap-1.5"
                        >
                          <Truck size={13} />
                          <span>Mark as Dispatched</span>
                        </button>
                      )}

                      {isInTransit && (
                        <button
                          onClick={() => onUpdateOrderStatus(order.id, 'delivered')}
                          className="px-3.5 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold rounded-none shadow-none transition-colors flex items-center gap-1.5"
                        >
                          <PackageCheck size={13} />
                          <span>Confirm Delivery</span>
                        </button>
                      )}

                      {isDelivered && (
                        <span className="text-[11px] text-[#111111] font-bold flex items-center gap-1">
                          <CheckCircle2 size={13} />
                          <span>Settled to Wallet</span>
                        </span>
                      )}
                    </div>

                  </div>

                </div>

                {/* Tracking bar footer */}
                <div className="px-5 py-2.5 bg-[#f5f5f5] border-t border-[#dcdcdc] text-[11px] text-[#5e5e5e] flex flex-wrap items-center justify-between gap-3 font-mono">
                  <span>AWB Tracking: <strong className="text-[#111111]">{order.trackingNumber}</strong></span>
                  <span>Dispatch Hub: {order.dispatchHub}</span>
                  <span>Est Weight: {order.packageWeight}</span>
                </div>
              </div>
            );
          })
        )}
      </div>

    </div>
  );
};
