export type Size = 'S' | 'M' | 'L' | 'XL' | 'XXL';

export const SIZES: Size[] = ['S', 'M', 'L', 'XL', 'XXL'];

export type EditionTag = 'Limited Drop' | 'Core Edition';

export interface ProductSlide {
  id: string;
  src: string;
  alt: string;
  label: string;
  caption: string;
}

export interface Product {
  id: string;
  title: string;
  edition: EditionTag;
  priceInr: number;
  featured?: boolean;
  subtitle: string;
  details: string[];
  slides: [ProductSlide, ProductSlide, ProductSlide];
  stockBySize: Record<Size, number>;
}
