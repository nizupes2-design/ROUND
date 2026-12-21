import { useState, useEffect } from 'react';
import { X, Search, PackageCheck, Clock, Truck, CheckCircle2, ExternalLink } from 'lucide-react';

interface OrderRecord {
  order_id: string;
  customer_name: string;
  phone: string;
  product_name: string;
  size: string;
  quantity: number;
  total_price: number;
  status: 'Pending' | 'Order Confirmed' | 'Shipped' | 'Delivered';
  tracking_link?: string;
  created_at: string;
}

interface TrackOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  supabaseUrl: string;
  supabaseAnonKey: string;
  initialOrderId?: string;
}

const STEPS: OrderRecord['status'][] = ['Pending', 'Order Confirmed', 'Shipped', 'Delivered'];

export function TrackOrderModal({
  isOpen,
  onClose,
  supabaseUrl,
  supabaseAnonKey,
  initialOrderId = '',
}: TrackOrderModalProps) {
  const [query, setQuery] = useState(initialOrderId);
  const [loading, setLoading] = useState(false);
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [searched, setSearched] = useState(false);

  const searchOrders = async (searchVal: string) => {
    const clean = searchVal.trim();
    if (!clean) return;

    setLoading(true);
    setError(null);
    setSearched(true);

    try {
      const encoded = encodeURIComponent(clean);
      const url = `${supabaseUrl}/rest/v1/orders?or=(order_id.ilike.${encoded},phone.ilike.*${encoded}*)&order=created_at.desc`;
      const res = await fetch(url, {
        headers: {
          apikey: supabaseAnonKey,
          Authorization: `Bearer ${supabaseAnonKey}`,
        },
      });

      if (!res.ok) throw new Error('Could not fetch order details.');
      const data = await res.json();
      setOrders(Array.isArray(data) ? data : []);
    } catch {
      setError('Something went wrong. Please try again.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && initialOrderId) {
      setQuery(initialOrderId);
      searchOrders(initialOrderId);
    }
  }, [isOpen, initialOrderId]);

  if (!isOpen) return null;

  const getStepIcon = (step: OrderRecord['status'], active: boolean) => {
    const cls = `w-4 h-4 ${active ? 'text-white' : 'text-[#111113]/40'}`;
    switch (step) {
      case 'Pending':
        return <Clock className={cls} />;
      case 'Order Confirmed':
        return <PackageCheck className={cls} />;
      case 'Shipped':
        return <Truck className={cls} />;
      case 'Delivered':
        return <CheckCircle2 className={cls} />;
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="liquid-glass bg-[#F7F7F9]/95 w-full max-w-lg rounded-[28px] p-5 sm:p-6 shadow-2xl border border-white/60 max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between gap-4 pb-4 border-b border-[#111113]/10">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-widest text-[#E61919]">
              Live Status
            </p>
            <h2 className="font-display-heading text-xl font-black text-[#111113]">
              Track Your Order
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-9 h-9 rounded-full bg-[#111113]/5 hover:bg-[#111113]/10 flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4 text-[#111113]" />
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            searchOrders(query);
          }}
          className="mt-4 flex gap-2"
        >
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Order ID (e.g. RND-1001) or Phone"
            className="flex-1 h-11 px-4 rounded-full bg-white border border-[#111113]/15 text-sm text-[#111113] focus:outline-none focus:border-[#E61919]"
          />
          <button
            type="submit"
            disabled={loading}
            className="h-11 px-5 rounded-full bg-[#111113] hover:bg-[#E61919] text-white text-xs font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Search className="w-3.5 h-3.5" />
            <span>{loading ? '...' : 'Track'}</span>
          </button>
        </form>

        {error && <p className="mt-4 text-xs text-[#E61919] font-medium">{error}</p>}

        {searched && !loading && orders.length === 0 && !error && (
          <div className="mt-6 text-center py-8 bg-white/60 rounded-2xl border border-[#111113]/5">
            <p className="text-sm font-semibold text-[#111113]">No order found</p>
            <p className="mt-1 text-xs text-[#111113]/55">
              Check your Order ID or phone number and try again.
            </p>
          </div>
        )}

        <div className="mt-5 space-y-4">
          {orders.map((order) => {
            const currentIdx = Math.max(0, STEPS.indexOf(order.status));
            return (
              <div
                key={order.order_id}
                className="bg-white rounded-2xl p-4 border border-[#111113]/10 shadow-sm"
              >
                <div className="flex items-start justify-between gap-2 pb-3 border-b border-[#111113]/5">
                  <div>
                    <span className="font-mono text-xs font-bold text-[#E61919]">
                      {order.order_id}
                    </span>
                    <h3 className="text-sm font-bold text-[#111113] mt-0.5">
                      {order.product_name} ({order.size}) × {order.quantity}
                    </h3>
                    <p className="text-[11px] text-[#111113]/55">{order.customer_name}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-[#111113] text-white whitespace-nowrap">
                    {order.status}
                  </span>
                </div>

                {/* Progress Stepper */}
                <div className="mt-4 grid grid-cols-4 gap-1">
                  {STEPS.map((step, idx) => {
                    const completed = idx <= currentIdx;
                    return (
                      <div key={step} className="flex flex-col items-center text-center gap-1.5">
                        <div
                          className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                            completed ? 'bg-[#E61919]' : 'bg-[#111113]/10'
                          }`}
                        >
                          {getStepIcon(step, completed)}
                        </div>
                        <span
                          className={`text-[10px] leading-tight font-semibold ${
                            completed ? 'text-[#111113]' : 'text-[#111113]/40'
                          }`}
                        >
                          {step}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {order.tracking_link && (
                  <a
                    href={order.tracking_link}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-4 w-full h-9 rounded-full bg-[#111113]/5 hover:bg-[#111113]/10 text-[#111113] text-xs font-semibold flex items-center justify-center gap-1.5"
                  >
                    <span>Track Courier Shipment</span>
                    <ExternalLink className="w-3.5 h-3.5" />
                  </a>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
