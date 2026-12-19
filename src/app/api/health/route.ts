import { apiOk } from "@/lib/api-response";
import { SITE_BRAND } from "@/data/siteConfig";

export const dynamic = "force-dynamic";

export async function GET() {
  return apiOk({
    service: SITE_BRAND.fullName,
    status: "healthy",
    phase: "1A-1B",
    integrations: {
      databaseConfigured: Boolean(process.env.DATABASE_URL),
      authConfigured: Boolean(process.env.AUTH_SECRET),
      crmFirebaseConfigured: Boolean(
        process.env.NEXT_PUBLIC_FIREBASE_API_KEY &&
          process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID
      ),
      crmServiceAccountConfigured: Boolean(
        process.env.FIREBASE_SERVICE_ACCOUNT_JSON ||
          process.env.FIREBASE_SERVICE_ACCOUNT_PATH
      ),
      crmSmtpConfigured: Boolean(
        process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
      ),
      cmsConfigured: Boolean(process.env.CMS_PROJECT_ID),
      mediaCdnConfigured: Boolean(process.env.MEDIA_CDN_URL || process.env.BLOB_READ_WRITE_TOKEN),
      paymentsConfigured: Boolean(process.env.PAYMENT_PROVIDER),
    },
  });
}
