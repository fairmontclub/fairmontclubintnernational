export interface SafariRegion {
  id: string;
  name: string;
  tagline: string;
}

export interface SafariAccommodation {
  id: string;
  name: string;
  price: number;
  beds: number;
  guests: number;
  size: string;
  description: string;
  amenities: string[];
  images: string[];
}

export interface SafariProperty {
  id: string;
  name: string;
  region: string;
  location: string;
  state: string;
  country: string;
  address: string;
  description: string;
  image: string;
  featured: boolean;
  accommodations: SafariAccommodation[];
}

export interface SafariTestimonial {
  name: string;
  when?: string;
  rating: number;
  source?: string;
  title?: string;
  text: string;
  avatar?: string;
  link?: string;
}

export interface SafariDataset {
  amenityLabels: Record<string, string>;
  regions: SafariRegion[];
  properties: SafariProperty[];
  testimonials?: SafariTestimonial[];
}
