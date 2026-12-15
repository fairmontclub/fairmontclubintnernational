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
      cmsConfigured: Boolean(process.env.CMS_PROJECT_ID),
      mediaCdnConfigured: Boolean(process.env.MEDIA_CDN_URL || process.env.BLOB_READ_WRITE_TOKEN),
      paymentsConfigured: Boolean(process.env.PAYMENT_PROVIDER),
    },
  });
}
