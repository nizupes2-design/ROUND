import { SIZES } from '../types/store';
import type { Product, Size } from '../types/store';

export function formatINR(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `₹${safe.toLocaleString('en-IN')}`;
}

export function getTotalStock(stockBySize: Record<Size, number>): number {
  return SIZES.reduce((sum, size) => sum + Math.max(0, stockBySize[size] ?? 0), 0);
}

export function getFirstAvailableSize(
  stockBySize: Record<Size, number>,
  preferred: Size = 'L'
): Size {
  if ((stockBySize[preferred] ?? 0) > 0) {
    return preferred;
  }
  for (const size of SIZES) {
    if ((stockBySize[size] ?? 0) > 0) {
      return size;
    }
  }
  return preferred;
}

export function formatStockLabel(count: number, size?: Size): string {
  if (count <= 0) {
    return size ? `${size}: Sold out` : 'Sold out';
  }
  if (size) {
    return `${size}: ${count} left`;
  }
  const unit = count === 1 ? 'piece' : 'pieces';
  return `${count} ${unit} available`;
}

export function buildInstagramOrderMessage(
  product: Pick<Product, 'title' | 'priceInr'>,
  size: Size
): string {
  return `Hi ROUND! I'd like to order: ${product.title} | Size: ${size} | Price: ${formatINR(product.priceInr)}`;
}

export async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to legacy textarea copy for restricted iframe contexts
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}
