import { CONFIG } from './data';

export interface ImageAssetMeta {
  src: string;
  width: number;
  height: number;
  placeholderBg: string;
}

const IMAGE_ASSET_MAP: Record<string, ImageAssetMeta> = {
  '/images/klever-logo.webp': {
    src: '/images/klever-logo.webp',
    width: 125,
    height: 126,
    placeholderBg: '#6B3447',
  },
  '/images/klever-blue-white.webp': {
    src: '/images/klever-blue-white.webp',
    width: 675,
    height: 1200,
    placeholderBg: '#DFE8E7',
  },
  '/images/klever-lilac.webp': {
    src: '/images/klever-lilac.webp',
    width: 675,
    height: 1200,
    placeholderBg: '#E6DDEC',
  },
  '/images/klever-green.webp': {
    src: '/images/klever-green.webp',
    width: 675,
    height: 1200,
    placeholderBg: '#E3ECDD',
  },
  '/images/klever-roses.webp': {
    src: '/images/klever-roses.webp',
    width: 675,
    height: 1200,
    placeholderBg: '#EDE2DF',
  },
  '/images/klever-mix.webp': {
    src: '/images/klever-mix.webp',
    width: 675,
    height: 1200,
    placeholderBg: '#EEDEE5',
  },
  '/images/klever-basket.webp': {
    src: '/images/klever-basket.webp',
    width: 675,
    height: 1200,
    placeholderBg: '#EAE4EB',
  },
};

export function resolveImageAsset(rawPath: string): ImageAssetMeta {
  const mapped = IMAGE_ASSET_MAP[rawPath];
  if (mapped) {
    return mapped;
  }

  return {
    src: rawPath,
    width: 675,
    height: 1200,
    placeholderBg: '#ECE7E0',
  };
}

export interface GalleryWorkItem {
  id: string;
  src: string;
  alt: string;
  width: number;
  height: number;
  placeholderBg: string;
  variant: 'tall' | 'medium';
  focus: string;
}

export const GALLERY_WORK_IMAGES: GalleryWorkItem[] = CONFIG.works
  .filter((item) => item.src.trim().length > 0)
  .map((item, idx) => {
    const asset = resolveImageAsset(item.src);
    return {
      id: `work-${idx + 1}`,
      src: asset.src,
      alt: item.alt || CONFIG.shopName,
      width: asset.width,
      height: asset.height,
      placeholderBg: asset.placeholderBg,
      variant: item.variant || 'medium',
      focus: item.focus || 'center center',
    };
  });
