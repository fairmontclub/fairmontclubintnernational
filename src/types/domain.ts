// Vendor-agnostic domain contracts and repository interfaces for Fairmont Club International.
// Concrete database/ORM/CMS/gateway implementations bind to these contracts in Phases 2-7.

export type DestinationScope = "domestic" | "international";

export type TravelTheme =
  | "family"
  | "honeymoon"
  | "safari"
  | "cruise"
  | "coastal"
  | "alpine"
  | "hill-station"
  | "urban";

export type MemberRole = "MEMBER" | "ADMIN";
export type MembershipStatus = "PENDING" | "ACTIVE" | "SUSPENDED" | "EXPIRED";
export type VoucherStatus = "ACTIVE" | "REDEEMED" | "EXPIRED" | "VOID";
export type PaymentStatus =
  | "PENDING"
  | "AUTHORIZED"
  | "CAPTURED"
  | "FAILED"
  | "REFUNDED";

export interface DestinationRecord {
  id: string;
  slug: string;
  name: string;
  location: string;
  country: string;
  region: string;
  scope: DestinationScope;
  themes: TravelTheme[];
  eyebrow: string;
  tagline: string;
  description: string;
  editorialNote: string;
  heroImageUrl: string;
  cardImageUrl: string;
  seasonWindow: string;
  indicativeRateFrom: number | null;
  currencyCode: string;
  isNewOpening: boolean;
  published: boolean;
}

export interface PartnerPropertyRecord {
  id: string;
  slug: string;
  destinationId: string;
  name: string;
  category: string;
  roomCategories: string[];
  amenities: string[];
  arrangementType: "owned" | "partner" | "club_allotment";
  cardImageUrl: string;
  published: boolean;
}

export interface ServicePackageRecord {
  id: string;
  slug: string;
  serviceType: "hotel" | "airline" | "cruise" | "family" | "honeymoon" | "safari";
  title: string;
  summary: string;
  durationNights?: number;
  destinationSlugs: string[];
  imageUrl: string;
  priceLabel: string; // e.g. "On Request" until client pricing is confirmed
  published: boolean;
}

export interface MembershipTierRecord {
  id: string;
  code: string;
  name: string;
  tenureYears: number;
  annualNightsAllowance: number;
  seasonEligibility: string[];
  unitCategories: string[];
  benefits: string[];
  priceDisplay: string;
  amcTermsSummary: string;
  active: boolean;
}

export interface MemberProfileRecord {
  id: string;
  memberNumber: string;
  fullName: string;
  email: string;
  phone: string;
  city?: string;
  role: MemberRole;
  membershipTierId: string;
  status: MembershipStatus;
  validFrom: string;
  validUntil: string;
  remainingNights: number;
  createdAt: string;
}

export interface EnquiryRecord {
  id: string;
  type: "stay" | "membership" | "contact" | "voucher_redemption" | "package";
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
  destinationSlug?: string;
  checkIn?: string;
  checkOut?: string;
  guestsCount?: number;
  notes?: string;
  sourcePath: string;
  status: "NEW" | "IN_REVIEW" | "RESPONDED" | "CLOSED";
  createdAt: string;
}

export interface VoucherRecord {
  id: string;
  code: string;
  title: string;
  memberId?: string;
  holderEmail?: string;
  eligibleScope: DestinationScope | "all";
  nightsIncluded: number;
  validUntil: string;
  status: VoucherStatus;
  redeemedAt?: string;
}

export interface PaymentRecord {
  id: string;
  idempotencyKey: string;
  memberId?: string;
  purpose: "membership_fee" | "annual_maintenance" | "booking_settlement" | "other";
  amountMinorUnits: number;
  currency: string;
  provider: string; // e.g., razorpay | cashfree | payu | stripe (chosen in Phase 6)
  providerOrderId?: string;
  providerPaymentId?: string;
  status: PaymentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TestimonialRecord {
  id: string;
  authorName: string;
  city?: string;
  rating?: number;
  quote: string;
  videoUrl?: string;
  posterUrl?: string;
  verifiedSource?: string;
  published: boolean;
}

// Repository contracts to be implemented once the database/CMS stack is finalized.
export interface IDestinationRepository {
  listPublished(filter?: { scope?: DestinationScope; region?: string }): Promise<DestinationRecord[]>;
  findBySlug(slug: string): Promise<DestinationRecord | null>;
}

export interface IEnquiryRepository {
  create(input: Omit<EnquiryRecord, "id" | "status" | "createdAt">): Promise<EnquiryRecord>;
}

export interface IVoucherRepository {
  findByCode(code: string): Promise<VoucherRecord | null>;
  markRedeemed(voucherId: string, enquiryId: string): Promise<VoucherRecord>;
}

export interface IPaymentRepository {
  findByIdempotencyKey(key: string): Promise<PaymentRecord | null>;
  createOrderRecord(input: Omit<PaymentRecord, "id" | "createdAt" | "updatedAt">): Promise<PaymentRecord>;
  updateStatusFromWebhook(providerOrderId: string, status: PaymentStatus, providerPaymentId?: string): Promise<PaymentRecord | null>;
}
