import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CraftSection } from './components/CraftSection';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { ResilientImage } from './components/ResilientImage';
import { RoundLogo } from './components/RoundLogo';
import { Toast } from './components/Toast';
import { TrackOrderModal } from './components/TrackOrderModal';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL, PRODUCTS as STATIC_PRODUCTS } from './data/products';
import type { EditionTag, Product } from './types/store';
import { getTotalStock } from './utils/storeLogic';

type FilterMode = 'ALL' | EditionTag;

const SUPABASE_URL = 'https://lmrqvkfquwkdzzczwohu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_CqNbaVri11CTWShtmTGKig_V5IwtGsG';

export default function App() {
  const [products, setProducts] = useState<Product[]>(STATIC_PRODUCTS);
  const [editionFilter, setEditionFilter] = useState<FilterMode>('ALL');
  const [activeProductId, setActiveProductId] = useState<string | null>(null);
  const [modalInitialSlide, setModalInitialSlide] = useState<number>(0);
  const [toastState, setToastState] = useState<{
    message: string;
    detail?: string;
  } | null>(null);
  const toastTimerRef = useRef<number | null>(null);

  // Track Order Modal State
  const [trackModalOpen, setTrackModalOpen] = useState(false);
  const [initialTrackId, setInitialTrackId] = useState('');

  // Live Site Settings from Admin Panel
  const [bannerUrl, setBannerUrl] = useState<string | null>(null);
  const [heroTitle, setHeroTitle] = useState<string>('Oversized Streetwear Essentials');
  const [heroSubtitle, setHeroSubtitle] = useState<string>('Heavyweight 260 GSM');
  const [igHandle, setIgHandle] = useState<string>(INSTAGRAM_HANDLE);
  const [igUrl, setIgUrl] = useState<string>(INSTAGRAM_PROFILE_URL);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const trackId = params.get('track');
    if (trackId) {
      setInitialTrackId(trackId);
      setTrackModalOpen(true);
    }
  }, []);

  useEffect(() => {
    let isMounted = true;

    async function fetchSiteSettings() {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/site_settings?select=banner_url,hero_title,hero_subtitle,instagram_handle&id=eq.1`,
          {
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
          }
        );

        if (!res.ok) return;
        const rows = await res.json();
        if (!isMounted || !Array.isArray(rows) || rows.length === 0) return;

        const settings = rows[0];
        if (settings.banner_url) setBannerUrl(settings.banner_url);
        else setBannerUrl(null);
        if (settings.hero_title) setHeroTitle(settings.hero_title);
        if (settings.hero_subtitle) setHeroSubtitle(settings.hero_subtitle);
        if (settings.instagram_handle) {
          const handle = String(settings.instagram_handle).replace(/^@/, '').trim();
          if (handle) {
            setIgHandle(`@${handle}`);
            setIgUrl(`https://www.instagram.com/${handle}/`);
          }
        }
      } catch (err) {
        console.error('Could not load live site settings:', err);
      }
    }

    async function fetchLiveProducts() {
      try {
        const res = await fetch(
          `${SUPABASE_URL}/rest/v1/products?select=*&is_active=eq.true&order=created_at.desc`,
          {
            headers: {
              apikey: SUPABASE_ANON_KEY,
              Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
            },
          }
        );

        if (!res.ok) return;
        const rows = await res.json();

        if (!isMounted || !Array.isArray(rows) || rows.length === 0) return;

        const mappedProducts: Product[] = rows.map((row: any) => {
          const hero = row.images?.hero || '';
          const lookbook = row.images?.lookbook || hero;
          const flatlay = row.images?.flatlay || hero;
          const edition: EditionTag =
            row.tag === 'Core Edition' ? 'Core Edition' : 'Limited Drop';
          const numericPrice = Number(row.price) || 699;
          const productTitle = row.name || 'ROUND Tee';

          return {
            ...STATIC_PRODUCTS[0],
            id: String(row.id),
            name: productTitle,
            title: productTitle,
            price: numericPrice,
            priceInr: numericPrice,
            edition,
            gsm: row.gsm || '260 GSM',
            details: Array.isArray(row.details) ? row.details : [],
            stockBySize: row.stock || { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
            slides: [
              {
                id: `${row.id}-hero`,
                src: hero,
                alt: `${productTitle} — Studio Hero View`,
                label: '01 · Studio Front',
              },
              {
                id: `${row.id}-lookbook`,
                src: lookbook,
                alt: `${productTitle} — Lookbook Back View`,
                label: '02 · Lookbook Back Artwork',
              },
              {
                id: `${row.id}-flatlay`,
                src: flatlay,
                alt: `${productTitle} — Flat-Lay & Packaging`,
                label: '03 · Flat-Lay & Brand Box',
              },
            ],
          } as unknown as Product;
        });

        setProducts([...mappedProducts, ...STATIC_PRODUCTS]);
      } catch (err) {
        console.error('Could not load live products from Supabase:', err);
      }
    }

    fetchSiteSettings();
    fetchLiveProducts();

    return () => {
      isMounted = false;
    };
  }, []);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const activeProduct: Product | null = useMemo(
    () => products.find((p) => p.id === activeProductId) ?? null,
    [products, activeProductId]
  );

  const filteredProducts = useMemo(() => {
    if (editionFilter === 'ALL') return products;
    return products.filter((p) => p.edition === editionFilter);
  }, [products, editionFilter]);

  const totalDropPieces = useMemo(
    () =>
      products.reduce(
        (sum, product) => sum + getTotalStock(product.stockBySize),
        0
      ),
    [products]
  );

  const openProductModal = (product: Product, slideIndex: number = 0) => {
    setModalInitialSlide(slideIndex);
    setActiveProductId(product.id);
  };

  const handleOrderCopied = (copiedMessage: string) => {
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    setToastState({
      message: 'Order details copied! Opening Instagram...',
      detail: copiedMessage,
    });
    toastTimerRef.current = window.setTimeout(() => {
      setToastState(null);
    }, 4200);
  };

  const filterButtons: { id: FilterMode; label: string }[] = [
    { id: 'ALL', label: 'All Drops' },
    { id: 'Limited Drop', label: 'Limited Drop' },
    { id: 'Core Edition', label: 'Core Edition' },
  ];

  const isSingleProductCatalog = products.length === 1;
  const flagshipProduct = products[0];
  const marqueeText =
    'DROP 01 LIVE • 260 GSM HEAVYWEIGHT COTTON • LIMITED EDITION • DM TO ORDER • ';

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      {/* 4. Infinite Scrolling Marquee */}
      <div className="marquee-wrapper w-full overflow-hidden bg-[#111113] text-white py-2.5 border-y border-white/10">
        <div className="marquee-track text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase whitespace-nowrap">
          <span>{marqueeText.repeat(6)}</span>
          <span aria-hidden="true">{marqueeText.repeat(6)}</span>
        </div>
      </div>

      {/* Dynamic Promo Banner (Admin Controlled — Clean, No Buttons) */}
      {bannerUrl && (
        <section className="mx-auto w-full max-w-[1200px] px-4 sm:px-6 pt-5 sm:pt-7 reveal-up">
          <div className="liquid-glass rounded-[22px] sm:rounded-[28px] p-1.5 sm:p-2 overflow-hidden shadow-sm">
            <img
              src={bannerUrl}
              alt="ROUND Special Promotion"
              className="w-full h-auto max-h-[380px] object-cover rounded-[16px] sm:rounded-[22px]"
            />
          </div>
        </section>
      )}

      <main className="flex-1">
        <section
          id="collection"
          aria-labelledby="storefront-heading"
          className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 sm:pt-12"
        >
          <div className="reveal-up flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#111113]/55">
                {/* 5. Pulsing Live Stock Dot */}
                <span className="live-pulse-dot" aria-hidden="true" />
                <span className="font-semibold text-[#E61919]">Drop 01 Live</span>
                <span aria-hidden="true">·</span>
                <span>{heroSubtitle}</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums font-semibold text-[#111113]/80">
                  {totalDropPieces}{' '}
                  {totalDropPieces === 1 ? 'piece' : 'pieces'} left
                </span>
              </div>
              <h1
                id="storefront-heading"
                className="mt-2 font-display-heading text-3xl sm:text-[42px] font-black tracking-[-0.015em] leading-[1.08] text-[#111113] [text-wrap:balance]"
              >
                {heroTitle}
              </h1>
            </div>

            {!isSingleProductCatalog && (
              <div
                role="group"
                aria-label="Filter tees by edition"
                className="liquid-glass rounded-full p-1 inline-flex items-center gap-1 self-start md:self-auto"
              >
                {filterButtons.map((btn) => {
                  const active = editionFilter === btn.id;
                  return (
                    <button
                      key={btn.id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setEditionFilter(btn.id)}
                      className={`h-9 px-4 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919] ${
                        active
                          ? 'bg-[#111113] text-white shadow-sm'
                          : 'text-[#111113]/65 hover:text-[#111113]'
                      }`}
                    >
                      {btn.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {filteredProducts.map((product, index) => (
              <div
                key={product.id}
                className="reveal-up flex"
                style={{ animationDelay: `${Math.min(index * 90, 450)}ms` }}
              >
                <ProductCard
                  product={product}
                  stockBySize={product.stockBySize}
                  onSelect={(selected) => openProductModal(selected, 0)}
                />
              </div>
            ))}

            {isSingleProductCatalog && flagshipProduct && (
              <div className="hidden sm:flex lg:col-span-2 liquid-glass rounded-[28px] p-5 lg:p-6 flex-col justify-between gap-5 reveal-up">
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="text-xs font-semibold tracking-wide text-[#E61919]">
                      3-View Lookbook &amp; Packaging
                    </p>
                    <h2 className="mt-1 font-display-heading text-xl lg:text-2xl font-extrabold tracking-[-0.015em] text-[#111113]">
                      Inspect Every Angle of Drop 01
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={() => openProductModal(flagshipProduct, 0)}
                    className="h-10 px-4 rounded-full liquid-glass-control text-xs font-semibold text-[#111113] inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919]"
                  >
                    <span>Select Size</span>
                    <ArrowUpRight className="w-3.5 h-3.5 stroke-[2.2]" aria-hidden="true" />
                  </button>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 flex-1">
                  <button
                    type="button"
                    onClick={() => openProductModal(flagshipProduct, 1)}
                    aria-label={`Inspect Lookbook Back View of ${flagshipProduct.name}`}
                    className="group relative rounded-[20px] overflow-hidden bg-[#EFEFF3] min-h-[260px] lg:min-h-[340px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E61919]"
                  >
                    <ResilientImage
                      src={flagshipProduct.slides[1].src}
                      alt={flagshipProduct.slides[1].alt}
                      fallbackTitle="Lookbook Back View"
                      className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-3 bottom-3 px-3.5 py-2 rounded-full liquid-glass flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111113]">
                        02 · Lookbook Back Artwork
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#E61919] shrink-0" aria-hidden="true" />
                    </div>
                  </button>

                  <button
                    type="button"
                    onClick={() => openProductModal(flagshipProduct, 2)}
                    aria-label={`Inspect Flat-Lay and Packaging Mockup of ${flagshipProduct.name}`}
                    className="group relative rounded-[20px] overflow-hidden bg-[#EFEFF3] min-h-[260px] lg:min-h-[340px] text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E61919]"
                  >
                    <ResilientImage
                      src={flagshipProduct.slides[2].src}
                      alt={flagshipProduct.slides[2].alt}
                      fallbackTitle="Flat-Lay & Packaging"
                      className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                    />
                    <div className="absolute inset-x-3 bottom-3 px-3.5 py-2 rounded-full liquid-glass flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold text-[#111113]">
                        03 · Flat-Lay &amp; Brand Box
                      </span>
                      <ArrowUpRight className="w-3.5 h-3.5 text-[#E61919] shrink-0" aria-hidden="true" />
                    </div>
                  </button>
                </div>

                <div className="pt-3 border-t border-[#111113]/[0.07] flex flex-wrap items-center justify-between gap-3 text-xs text-[#111113]/60">
                  <span>Pure White 100% Heavyweight Combed Cotton (260 GSM)</span>
                  <span>Modern Relaxed Drop-Shoulder Fit · High-Density Screen Print</span>
                </div>
              </div>
            )}
          </div>
        </section>

        <div className="reveal-up" style={{ animationDelay: '220ms' }}>
          <CraftSection />
        </div>
      </main>

      <footer className="border-t border-[#111113]/[0.07] bg-white/50 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RoundLogo className="h-[20px]" />
            <span className="text-xs text-[#111113]/50">
              Luxury Streetwear · Heavyweight 260 GSM
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#111113]/50">
            <button
              type="button"
              onClick={() => setTrackModalOpen(true)}
              className="font-semibold text-[#E61919] hover:underline cursor-pointer"
            >
              Track Order
            </button>
            <span aria-hidden="true">·</span>
            <a
              href={igUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#111113]/75 hover:text-[#E61919] transition-colors"
            >
              {igHandle}
            </a>
            <span aria-hidden="true">·</span>
            <p>© {new Date().getFullYear()} ROUND Studio.</p>
          </div>
        </div>
      </footer>

      <ProductModal
        product={activeProduct}
        initialSlideIndex={modalInitialSlide}
        onClose={() => setActiveProductId(null)}
        onOrderCopied={handleOrderCopied}
      />

      <TrackOrderModal
        isOpen={trackModalOpen}
        onClose={() => setTrackModalOpen(false)}
        supabaseUrl={SUPABASE_URL}
        supabaseAnonKey={SUPABASE_ANON_KEY}
        initialOrderId={initialTrackId}
      />

      <Toast message={toastState?.message ?? null} detail={toastState?.detail} />
    </div>
  );
}
