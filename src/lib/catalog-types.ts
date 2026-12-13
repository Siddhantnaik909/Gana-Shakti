export type SeedReview = {
  author: string;
  company: string;
  role?: string;
  rating: number;
  title: string;
  body: string;
};

export type SeedProduct = {
  series: string;
  family: string;
  published: boolean;
  sourcePage: number;
  sourceDocument: string;
  slug: string;
  name: string;
  brand: string;
  categorySlug: string;
  sku: string;
  tagline: string;
  description: string;
  price: number | null;
  compareAt?: number;
  images: string[];
  highlights: string[];
  specs: { label: string; value: string }[];
  badges: string[];
  stock: number | null;
  leadTime: string | null;
  warranty: string | null;
  featured: boolean;
  bestSeller: boolean;
  reviews?: SeedReview[];
};

export type SeedCategory = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  image: string;
  sortOrder: number;
};

export type CatalogData = {
  categories: SeedCategory[];
  products: SeedProduct[];
};
