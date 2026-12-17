import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { CraftSection } from './components/CraftSection';
import { Header } from './components/Header';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { ResilientImage } from './components/ResilientImage';
import { RoundLogo } from './components/RoundLogo';
import { Toast } from './components/Toast';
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

  // Fetch live products from Supabase REST API
  useEffect(() => {
    let isMounted = true;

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

          return {
            ...STATIC_PRODUCTS[0],
            id: String(row.id),
            name: row.name || 'ROUND Tee',
            price: Number(row.price) || 699,
            edition,
            gsm: row.gsm || '260 GSM',
            details: Array.isArray(row.details) ? row.details : [],
            stockBySize: row.stock || { S: 0, M: 0, L: 0, XL: 0, XXL: 0 },
            slides: [
              {
                src: hero,
                alt: `${row.name} — Studio Hero View`,
                label: '01 · Studio Front',
              },
              {
                src: lookbook,
                alt: `${row.name} — Lookbook Back View`,
                label: '02 · Lookbook Back Artwork',
              },
              {
                src: flatlay,
                alt: `${row.name} — Flat-Lay & Packaging`,
                label: '03 · Flat-Lay & Brand Box',
              },
            ],
          } as Product;
        });

        // Show live Supabase products together with your existing static catalog (or replace if you prefer)
        setProducts([...mappedProducts, ...STATIC_PRODUCTS]);
      } catch (err) {
        console.error('Could not load live products from Supabase:', err);
      }
    }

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

  return (
    <div className="min-h-screen flex flex-col">
      <Header />

      <main className="flex-1">
        {/* Direct Digital Catalog — No Preloader */}
        <section
          id="collection"
          aria-labelledby="storefront-heading"
          className="mx-auto max-w-[1200px] px-4 sm:px-6 pt-8 sm:pt-12"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 sm:pb-10">
            <div className="max-w-xl">
              <div className="flex items-center gap-2 text-xs font-medium text-[#111113]/55">
                <span className="font-semibold text-[#E61919]">Drop 01</span>
                <span aria-hidden="true">·</span>
                <span>Heavyweight 260 GSM</span>
                <span aria-hidden="true">·</span>
                <span className="tabular-nums">
                  {totalDropPieces}{' '}
                  {totalDropPieces === 1 ? 'piece' : 'pieces'} available
                </span>
              </div>
              <h1
                id="storefront-heading"
                className="mt-2 font-display-heading text-3xl sm:text-[42px] font-black tracking-[-0.015em] leading-[1.08] text-[#111113] [text-wrap:balance]"
              >
                Oversized Streetwear Essentials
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

          {/* Responsive Liquid Glass Catalog Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 lg:gap-7 items-stretch">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                stockBySize={product.stockBySize}
                onSelect={(selected) => openProductModal(selected, 0)}
              />
            ))}

            {/* Companion Lookbook & Packaging Previews when catalog has 1 model */}
            {isSingleProductCatalog && flagshipProduct && (
              <div className="hidden sm:flex lg:col-span-2 liquid-glass rounded-[28px] p-5 lg:p-6 flex-col justify-between gap-5">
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

        <CraftSection />
      </main>

      {/* Minimalist Lookbook Footer */}
      <footer className="border-t border-[#111113]/[0.07] bg-white/50 backdrop-blur-md">
        <div className="mx-auto max-w-[1200px] px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <RoundLogo className="h-[20px]" />
            <span className="text-xs text-[#111113]/50">
              Luxury Streetwear · Heavyweight 260 GSM
            </span>
          </div>
          <div className="flex items-center gap-4 text-xs text-[#111113]/50">
            <a
              href={INSTAGRAM_PROFILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-[#111113]/75 hover:text-[#E61919] transition-colors"
            >
              {INSTAGRAM_HANDLE}
            </a>
            <span aria-hidden="true">·</span>
            <p>© {new Date().getFullYear()} ROUND Studio.</p>
          </div>
        </div>
      </footer>

      {/* Interactive 3-Mockup Product Detail Sheet */}
      <ProductModal
        product={activeProduct}
        initialSlideIndex={modalInitialSlide}
        onClose={() => setActiveProductId(null)}
        onOrderCopied={handleOrderCopied}
      />

      {/* Liquid Glass Clipboard & Redirect Toast */}
      <Toast message={toastState?.message ?? null} detail={toastState?.detail} />
    </div>
  );
}
