import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight, Instagram, X } from 'lucide-react';
import { INSTAGRAM_HANDLE, INSTAGRAM_PROFILE_URL } from '../data/products';
import { SIZES } from '../types/store';
import type { Product, Size } from '../types/store';
import {
  buildInstagramOrderMessage,
  copyTextToClipboard,
  formatINR,
  formatStockLabel,
  getFirstAvailableSize,
} from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductModalProps {
  product: Product | null;
  initialSlideIndex?: number;
  onClose: () => void;
  onOrderCopied: (copiedMessage: string) => void;
}

export function ProductModal({
  product,
  initialSlideIndex = 0,
  onClose,
  onOrderCopied,
}: ProductModalProps) {
  const [slideIndex, setSlideIndex] = useState(initialSlideIndex);
  const [selectedSize, setSelectedSize] = useState<Size>('L');
  const [dragOffsetX, setDragOffsetX] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const pointerStartX = useRef<number | null>(null);

  useEffect(() => {
    if (!product) return;
    setSlideIndex(initialSlideIndex);
    setSelectedSize(getFirstAvailableSize(product.stockBySize, 'L'));
    setDragOffsetX(0);
    setIsDragging(false);
  }, [product?.id, initialSlideIndex]);

  useEffect(() => {
    if (!product) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      } else if (e.key === 'ArrowRight') {
        setSlideIndex((prev) => (prev + 1) % product.slides.length);
      } else if (e.key === 'ArrowLeft') {
        setSlideIndex(
          (prev) => (prev - 1 + product.slides.length) % product.slides.length
        );
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [product, onClose]);

  if (!product) return null;

  const slides = product.slides;
  const activeSlide = slides[slideIndex];
  const currentSizeStock = product.stockBySize[selectedSize] ?? 0;
  const isSelectedSoldOut = currentSizeStock <= 0;

  const goPrev = () => {
    setSlideIndex((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goNext = () => {
    setSlideIndex((prev) => (prev + 1) % slides.length);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0 && e.pointerType === 'mouse') return;
    pointerStartX.current = e.clientX;
    setIsDragging(true);
    setDragOffsetX(0);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (pointerStartX.current === null) return;
    const dx = e.clientX - pointerStartX.current;
    setDragOffsetX(Math.max(-140, Math.min(140, dx)));
  };

  const finishDrag = (clientX?: number) => {
    if (pointerStartX.current === null) return;
    const dx =
      typeof clientX === 'number'
        ? clientX - pointerStartX.current
        : dragOffsetX;
    const threshold = 48;
    if (dx <= -threshold) {
      goNext();
    } else if (dx >= threshold) {
      goPrev();
    }
    pointerStartX.current = null;
    setIsDragging(false);
    setDragOffsetX(0);
  };

  const handleOrderNowClick = (e: React.MouseEvent<HTMLAnchorElement>) => {
    if (isSelectedSoldOut) {
      e.preventDefault();
      return;
    }
    const orderMessage = buildInstagramOrderMessage(product, selectedSize);
    void copyTextToClipboard(orderMessage);
    onOrderCopied(orderMessage);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center p-0 sm:p-6 bg-[#111113]/28 backdrop-blur-md"
      role="dialog"
      aria-modal="true"
      aria-labelledby="product-modal-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="liquid-glass-sheet relative w-full sm:max-w-[940px] max-h-[92vh] sm:max-h-[88vh] rounded-t-[32px] sm:rounded-[34px] overflow-y-auto overscroll-contain">
        <button
          type="button"
          onClick={onClose}
          aria-label="Close product details"
          className="absolute top-4 right-4 z-20 w-10 h-10 rounded-full liquid-glass-control flex items-center justify-center text-[#111113] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919]"
        >
          <X className="w-5 h-5 stroke-[2]" aria-hidden="true" />
        </button>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 p-4 sm:p-6 lg:p-7">
          {/* 3-Mockup Interactive Carousel */}
          <div className="md:col-span-6 flex flex-col gap-3">
            <div
              data-testid="mockup-carousel"
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={(e) => finishDrag(e.clientX)}
              onPointerCancel={() => finishDrag()}
              onPointerLeave={() => {
                if (isDragging) finishDrag();
              }}
              className="relative w-full aspect-[4/4.3] max-h-[340px] sm:aspect-[3/4] sm:max-h-[520px] rounded-[24px] overflow-hidden bg-[#EFEFF3] select-none touch-pan-y cursor-grab active:cursor-grabbing"
            >
              <div
                className="flex h-full w-full"
                style={{
                  transform: `translate3d(calc(-${slideIndex * 100}% + ${dragOffsetX}px), 0, 0)`,
                  transition: isDragging
                    ? 'none'
                    : 'transform 380ms cubic-bezier(0.16, 1, 0.3, 1)',
                }}
              >
                {slides.map((slide, idx) => (
                  <div
                    key={slide.id}
                    className="w-full h-full shrink-0 relative"
                  >
                    <ResilientImage
                      src={slide.src}
                      alt={slide.alt}
                      fallbackTitle={slide.label}
                      draggable={false}
                      className={`w-full h-full object-cover pointer-events-none ${
                        idx === 1 ? 'object-top' : 'object-center'
                      }`}
                    />
                  </div>
                ))}
              </div>

              {/* Arrow Controls */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goPrev();
                }}
                aria-label="Previous mockup"
                className="absolute left-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-[#111113] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919]"
              >
                <ChevronLeft className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </button>

              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  goNext();
                }}
                aria-label="Next mockup"
                className="absolute right-3 top-1/2 -translate-y-1/2 z-10 w-10 h-10 rounded-full liquid-glass flex items-center justify-center text-[#111113] hover:scale-105 active:scale-95 transition-transform cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919]"
              >
                <ChevronRight className="w-5 h-5 stroke-[2]" aria-hidden="true" />
              </button>

              {/* Subtle Bottom Glass Caption & Pagination Dots */}
              <div className="absolute inset-x-3 bottom-3 flex items-center justify-between gap-2 px-3.5 py-2 rounded-full liquid-glass">
                <span
                  data-testid="carousel-slide-label"
                  className="text-xs font-medium text-[#111113] truncate"
                >
                  <span className="font-[var(--font-mono)] text-[#111113]/55 mr-1.5 tabular-nums">
                    0{slideIndex + 1}/0{slides.length}
                  </span>
                  {activeSlide.label}
                </span>

                <div
                  className="flex items-center gap-1.5 shrink-0"
                  role="tablist"
                  aria-label="Mockup slides"
                >
                  {slides.map((slide, idx) => (
                    <button
                      key={slide.id}
                      type="button"
                      role="tab"
                      aria-selected={idx === slideIndex}
                      aria-label={`View slide ${idx + 1}: ${slide.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        setSlideIndex(idx);
                      }}
                      className={`h-2 rounded-full transition-all cursor-pointer ${
                        idx === slideIndex
                          ? 'w-5 bg-[#E61919]'
                          : 'w-2 bg-[#111113]/25 hover:bg-[#111113]/45'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>

            {/* 3-Mockup Thumbnail Strip */}
            <div className="grid grid-cols-3 gap-2.5">
              {slides.map((slide, idx) => {
                const isActive = idx === slideIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => setSlideIndex(idx)}
                    aria-label={`Select mockup ${idx + 1}: ${slide.label}`}
                    aria-pressed={isActive}
                    className={`group relative rounded-[16px] overflow-hidden p-1 transition-all cursor-pointer text-left focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919] ${
                      isActive
                        ? 'ring-2 ring-[#E61919] bg-white/90'
                        : 'ring-1 ring-[#111113]/10 bg-white/55 hover:bg-white/85'
                    }`}
                  >
                    <div className="aspect-[4/3] w-full rounded-[12px] overflow-hidden bg-[#EFEFF3]">
                      <ResilientImage
                        src={slide.src}
                        alt={slide.label}
                        fallbackTitle={slide.label}
                        className={`w-full h-full object-cover ${
                          idx === 1 ? 'object-top' : 'object-center'
                        }`}
                      />
                    </div>
                    <p
                      className={`mt-1.5 px-1 text-[11px] font-medium truncate ${
                        isActive ? 'text-[#111113]' : 'text-[#111113]/60'
                      }`}
                    >
                      {slide.label}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Product Details & Instagram Direct Order Module */}
          <div className="md:col-span-6 flex flex-col justify-between gap-6 pt-1 md:pt-2 md:pr-6">
            <div className="space-y-5">
              <div>
                <p
                  className={`text-xs font-semibold tracking-wide ${
                    product.edition === 'Limited Drop'
                      ? 'text-[#E61919]'
                      : 'text-[#111113]/55'
                  }`}
                >
                  {product.edition}
                </p>
                <h2
                  id="product-modal-title"
                  className="mt-1.5 font-display-heading text-2xl sm:text-[28px] font-extrabold tracking-[-0.015em] leading-[1.16] text-[#111113] [text-wrap:balance]"
                >
                  {product.title}
                </h2>
                <div className="mt-3 flex items-baseline gap-3">
                  <span className="text-2xl font-bold text-[#111113] tabular-nums">
                    {formatINR(product.priceInr)}
                  </span>
                  <span className="text-xs text-[#111113]/55">
                    Direct DM order · Pan-India courier delivery
                  </span>
                </div>
              </div>

              {/* Garment Details */}
              <div className="pt-4 border-t border-[#111113]/[0.08]">
                <h3 className="text-xs font-semibold text-[#111113]/55 mb-2.5">
                  Garment Details
                </h3>
                <ul className="space-y-1.5 text-sm text-[#111113]/82 leading-relaxed">
                  {product.details.map((detail) => (
                    <li key={detail} className="flex items-start gap-2.5">
                      <span
                        aria-hidden="true"
                        className="mt-2 w-1 h-1 rounded-full bg-[#111113]/40 shrink-0"
                      />
                      <span>{detail}</span>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Size Selector Pills & Dynamic Available Pieces Badge */}
              <div className="pt-4 border-t border-[#111113]/[0.08]">
                <div className="flex items-center justify-between gap-2 mb-3">
                  <span className="text-xs font-semibold text-[#111113]/70">
                    Select Size
                  </span>
                  <span
                    data-testid="modal-size-stock"
                    className={`text-xs font-semibold tabular-nums ${
                      isSelectedSoldOut
                        ? 'text-[#111113]/45'
                        : currentSizeStock <= 2
                          ? 'text-[#E61919]'
                          : 'text-[#111113]/75'
                    }`}
                  >
                    {formatStockLabel(currentSizeStock, selectedSize)}
                  </span>
                </div>

                <div
                  role="radiogroup"
                  aria-label="Choose garment size"
                  className="grid grid-cols-5 gap-2"
                >
                  {SIZES.map((size) => {
                    const count = product.stockBySize[size] ?? 0;
                    const soldOut = count <= 0;
                    const isSelected = selectedSize === size;
                    return (
                      <button
                        key={size}
                        type="button"
                        role="radio"
                        aria-checked={isSelected}
                        aria-label={`Size ${size}, ${formatStockLabel(count)}`}
                        onClick={() => setSelectedSize(size)}
                        className={`h-11 rounded-full text-sm font-semibold cursor-pointer whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#E61919] ${
                          isSelected
                            ? 'bg-[#111113] text-white shadow-sm'
                            : soldOut
                              ? 'bg-[#111113]/[0.04] text-[#111113]/35 line-through'
                              : 'liquid-glass-control text-[#111113]'
                        }`}
                      >
                        {size}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Single Prominent Instagram Order Now CTA */}
            <div className="pt-4 border-t border-[#111113]/[0.08] space-y-3">
              <a
                href={isSelectedSoldOut ? undefined : INSTAGRAM_PROFILE_URL}
                target="_blank"
                rel="noopener noreferrer"
                aria-disabled={isSelectedSoldOut}
                onClick={handleOrderNowClick}
                data-testid="order-now-instagram-cta"
                className={`w-full h-13 px-6 rounded-full crimson-pill-cta text-sm sm:text-[15px] font-semibold text-white inline-flex items-center justify-center gap-2.5 whitespace-nowrap focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#111113] ${
                  isSelectedSoldOut
                    ? 'opacity-45 pointer-events-none'
                    : 'cursor-pointer'
                }`}
              >
                <Instagram className="w-[18px] h-[18px] stroke-[2.1]" aria-hidden="true" />
                <span>{isSelectedSoldOut ? 'Sold Out' : 'Order Now'}</span>
              </a>
              <p className="text-[11px] leading-relaxed text-[#111113]/52 text-center">
                Copies your order message &amp; opens{' '}
                <span className="font-semibold text-[#111113]/75">
                  {INSTAGRAM_HANDLE}
                </span>{' '}
                — just paste and send your address for courier delivery.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
