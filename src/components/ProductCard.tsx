import { ArrowUpRight } from 'lucide-react';
import type { Product, Size } from '../types/store';
import { formatINR, formatStockLabel, getTotalStock } from '../utils/storeLogic';
import { ResilientImage } from './ResilientImage';

interface ProductCardProps {
  product: Product;
  stockBySize: Record<Size, number>;
  onSelect: (product: Product) => void;
}

export function ProductCard({
  product,
  stockBySize,
  onSelect,
}: ProductCardProps) {
  const totalStock = getTotalStock(stockBySize);
  const coverSlide = product.slides[0];
  const isSoldOut = totalStock === 0;

  return (
    <article
      data-testid={`product-card-${product.id}`}
      className="liquid-glass-card rounded-[28px] p-3 sm:p-3.5 flex flex-col"
    >
      <button
        type="button"
        onClick={() => onSelect(product)}
        aria-label={`View ${product.title}, ${formatINR(product.priceInr)}, ${formatStockLabel(totalStock)}`}
        className="group text-left flex flex-col flex-1 w-full rounded-[20px] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#E61919] cursor-pointer"
      >
        <div className="relative w-full aspect-[3/4] rounded-[20px] overflow-hidden bg-[#EFEFF3]">
          <ResilientImage
            src={coverSlide.src}
            alt={coverSlide.alt}
            fallbackTitle={product.title}
            className="w-full h-full object-cover object-center transition-transform duration-500 ease-out group-hover:scale-[1.03]"
          />

          <div
            aria-hidden="true"
            className="absolute bottom-3 right-3 w-9 h-9 rounded-full liquid-glass flex items-center justify-center text-[#111113] opacity-90 sm:opacity-0 sm:translate-y-1 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-200"
          >
            <ArrowUpRight className="w-4 h-4 stroke-[2]" />
          </div>
        </div>

        <div className="pt-4 px-1.5 pb-1.5 flex flex-col flex-1 justify-between gap-3">
          <div>
            <div className="flex items-center justify-between gap-2 text-xs">
              <span
                className={`font-semibold tracking-wide ${
                  product.edition === 'Limited Drop'
                    ? 'text-[#E61919]'
                    : 'text-[#111113]/55'
                }`}
              >
                {product.edition}
              </span>
              <span className="text-[#111113]/45 font-medium tabular-nums">
                260 GSM
              </span>
            </div>

            <h2 className="mt-1.5 text-[17px] sm:text-[18px] font-semibold leading-snug text-[#111113] tracking-[-0.015em] group-hover:text-[#E61919] transition-colors">
              {product.title}
            </h2>
          </div>

          <div className="pt-2.5 border-t border-[#111113]/[0.06] flex items-baseline justify-between gap-3">
            <span className="text-[16px] font-semibold text-[#111113] tabular-nums">
              {formatINR(product.priceInr)}
            </span>
            <span
              data-testid={`product-stock-${product.id}`}
              className={`text-xs font-medium tabular-nums ${
                isSoldOut
                  ? 'text-[#111113]/45'
                  : totalStock <= 5
                    ? 'text-[#E61919]'
                    : 'text-[#111113]/60'
              }`}
            >
              {formatStockLabel(totalStock)}
            </span>
          </div>
        </div>
      </button>
    </article>
  );
}
