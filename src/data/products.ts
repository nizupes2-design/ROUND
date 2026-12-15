import type { Product } from '../types/store';

export const INSTAGRAM_PROFILE_URL =
  'https://www.instagram.com/round.in_?cnvx=b3FjZmV6Y25rZ3Rx';

export const INSTAGRAM_HANDLE = '@round.in_';

export const MOCKUP_ASSETS = {
  studioHero: '/assets/aistudio/1797327512739_2fd94a60.png',
  lookbookBack: '/assets/aistudio/1797327521337_37e2e061.png',
  flatlayPackaging: '/assets/aistudio/1797327529232_41cc7b34.png',
} as const;

// Add future ROUND T-shirt models to this array to automatically populate the catalog grid.
export const PRODUCTS: Product[] = [
  {
    id: 'vahayil-vakkachan-tee',
    title: 'Vahayil Vakkachan Oversized Tee',
    edition: 'Limited Drop',
    priceInr: 699,
    featured: true,
    subtitle:
      'Pure white 260 GSM oversized drop-shoulder silhouette with crimson chest ROUND mark and monochrome VAHAYIL VAKKACHAN back portrait.',
    details: [
      'Pure White 100% Heavyweight Combed Cotton (260 GSM)',
      'Modern Relaxed Drop-Shoulder Fit',
      'High-Density Screen Print',
    ],
    slides: [
      {
        id: 'vv-studio-hero',
        src: MOCKUP_ASSETS.studioHero,
        alt: 'Studio Hero Mockup of the white Vahayil Vakkachan Oversized Tee with bold crimson red ROUND chest print on a minimalist pedestal',
        label: 'Studio Hero',
        caption: 'Pure white 260 GSM oversized tee with crimson ROUND chest print',
      },
      {
        id: 'vv-lookbook-back',
        src: MOCKUP_ASSETS.lookbookBack,
        alt: 'Lookbook back view of a model wearing the white Vahayil Vakkachan Oversized Tee displaying the full monochrome portrait and bold red VAHAYIL VAKKACHAN graphic artwork',
        label: 'Lookbook Back',
        caption: 'Full VAHAYIL VAKKACHAN monochrome portrait & crimson back print',
      },
      {
        id: 'vv-flatlay-packaging',
        src: MOCKUP_ASSETS.flatlayPackaging,
        alt: 'Flat-lay and packaging mockup showing the folded white ROUND T-shirt beside the signature white and red ROUND brand box',
        label: 'Flat-Lay & Box',
        caption: 'Folded garment paired with the signature white & red ROUND box',
      },
    ],
    stockBySize: {
      S: 3,
      M: 5,
      L: 4,
      XL: 2,
      XXL: 1,
    },
  },
];

export const STUDIO_CRAFT_IMAGE = MOCKUP_ASSETS.flatlayPackaging;
