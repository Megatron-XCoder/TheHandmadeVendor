export type Product = {
  id: number;
  slug?: string;
  title: string;
  reviews: number;
  price: number;
  discountedPrice: number;
  imgs?: {
    thumbnails: string[];
    previews: string[];
  };
  category?: string;
  material?: string;
  badge?: string;
  rating?: number;
  inStock?: boolean;
  isBespoke?: boolean;
  isPreorder?: boolean;
  description?: string;
  details?: string;
  dimensions?: string;
  hardware?: string;
  care?: string;
  finishes?: Array<{ name: string; hex: string }>;
};
