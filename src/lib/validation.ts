export interface ValidationResult<T> {
  ok: boolean;
  data?: T;
  errors?: Record<string, string>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE_RE = /^[+\d][\d\s\-().]{6,20}$/;
const ISO_DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

export function sanitizeText(value: unknown, maxLength = 500): string {
  if (typeof value !== "string") return "";
  return value.replace(/[\u0000-\u001F\u007F]/g, "").trim().slice(0, maxLength);
}

export function validateNewsletterInput(raw: unknown): ValidationResult<{ email: string }> {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const email = sanitizeText(obj.email, 180).toLowerCase();
  if (!EMAIL_RE.test(email)) {
    return { ok: false, errors: { email: "Please enter a valid email address." } };
  }
  return { ok: true, data: { email } };
}

export interface EnquiryInput {
  type: "stay" | "membership" | "contact" | "package";
  fullName: string;
  email: string;
  phone?: string;
  city?: string;
  destinationSlug?: string;
  checkIn?: string;
  checkOut?: string;
  notes?: string;
}

export function validateEnquiryInput(raw: unknown): ValidationResult<EnquiryInput> {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const errors: Record<string, string> = {};

  const allowedTypes = new Set(["stay", "membership", "contact", "package"]);
  const typeRaw = sanitizeText(obj.type || "stay", 30);
  const type = (allowedTypes.has(typeRaw) ? typeRaw : "stay") as EnquiryInput["type"];

  const fullName = sanitizeText(obj.fullName, 120);
  const email = sanitizeText(obj.email, 180).toLowerCase();
  const phone = sanitizeText(obj.phone, 30);
  const city = sanitizeText(obj.city, 80);
  const destinationSlug = sanitizeText(obj.destinationSlug, 100);
  const checkIn = sanitizeText(obj.checkIn, 20);
  const checkOut = sanitizeText(obj.checkOut, 20);
  const notes = sanitizeText(obj.notes, 1500);

  if (fullName.length < 2) {
    errors.fullName = "Full name is required.";
  }
  if (!EMAIL_RE.test(email)) {
    errors.email = "A valid email address is required.";
  }
  if (phone && !PHONE_RE.test(phone)) {
    errors.phone = "Please provide a valid phone number.";
  }
  if (checkIn && !ISO_DATE_RE.test(checkIn)) {
    errors.checkIn = "Check-in date must be YYYY-MM-DD.";
  }
  if (checkOut && !ISO_DATE_RE.test(checkOut)) {
    errors.checkOut = "Check-out date must be YYYY-MM-DD.";
  }
  if (checkIn && checkOut && checkOut < checkIn) {
    errors.checkOut = "Check-out date must be on or after check-in date.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return {
    ok: true,
    data: {
      type,
      fullName,
      email,
      ...(phone ? { phone } : {}),
      ...(city ? { city } : {}),
      ...(destinationSlug ? { destinationSlug } : {}),
      ...(checkIn ? { checkIn } : {}),
      ...(checkOut ? { checkOut } : {}),
      ...(notes ? { notes } : {}),
    },
  };
}

export function validateVoucherLookupInput(
  raw: unknown
): ValidationResult<{ code: string; emailOrPhone: string }> {
  const obj = typeof raw === "object" && raw !== null ? (raw as Record<string, unknown>) : {};
  const errors: Record<string, string> = {};

  const code = sanitizeText(obj.code, 40).toUpperCase();
  const emailOrPhone = sanitizeText(obj.emailOrPhone, 180);

  if (code.length < 4) {
    errors.code = "Please enter a valid voucher code.";
  }
  if (!EMAIL_RE.test(emailOrPhone.toLowerCase()) && !PHONE_RE.test(emailOrPhone)) {
    errors.emailOrPhone = "Enter your registered email address or phone number.";
  }

  if (Object.keys(errors).length > 0) {
    return { ok: false, errors };
  }

  return { ok: true, data: { code, emailOrPhone } };
}
