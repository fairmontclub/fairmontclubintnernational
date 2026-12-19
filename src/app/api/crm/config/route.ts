import { NextResponse } from "next/server";
import { SITE_BRAND } from "@/data/siteConfig";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

export async function GET() {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() || "";
  const authDomain = process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() || "";
  const projectId = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() || "";
  const storageBucket =
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() || "";
  const messagingSenderId =
    process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() || "";
  const appId = process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim() || "";
  const measurementId =
    process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID?.trim() || "";
  const databaseId =
    process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID?.trim() || "(default)";

  const firebaseConfigured = Boolean(apiKey && projectId && appId);
  const firebaseStorageEnabled =
    process.env.NEXT_PUBLIC_FIREBASE_STORAGE_ENABLED === "true";

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/+$/, "") || "";

  const supportEmail =
    process.env.NEXT_PUBLIC_CRM_SUPPORT_EMAIL?.trim() ||
    SITE_BRAND.conciergeEmail;
  const reservationsEmail =
    process.env.NEXT_PUBLIC_CRM_RESERVATIONS_EMAIL?.trim() ||
    "reservations@fairmontclub.com";
  const helpline =
    process.env.NEXT_PUBLIC_CRM_HELPLINE?.trim() || SITE_BRAND.conciergePhone;
  const whatsapp = process.env.NEXT_PUBLIC_CRM_WHATSAPP?.trim() || "";
  const officeAddress =
    process.env.NEXT_PUBLIC_CRM_OFFICE_ADDRESS?.trim() ||
    SITE_BRAND.headquartersPlaceholder;

  const emailJsPublicKey =
    process.env.NEXT_PUBLIC_EMAILJS_PUBLIC_KEY?.trim() || "";
  const emailJsServiceId =
    process.env.NEXT_PUBLIC_EMAILJS_SERVICE_ID?.trim() || "";
  const emailJsTemplateId =
    process.env.NEXT_PUBLIC_EMAILJS_TEMPLATE_ID?.trim() || "";

  const configPayload = {
    firebaseConfigured,
    firebaseStorageEnabled,
    firebase: {
      apiKey,
      authDomain,
      projectId,
      storageBucket,
      messagingSenderId,
      appId,
      databaseId,
      ...(measurementId ? { measurementId } : {}),
    },
    brand: {
      name: SITE_BRAND.name,
      fullName: SITE_BRAND.fullName,
      shortName: SITE_BRAND.name,
      idPrefix: "FCI",
      siteUrl,
      supportEmail,
      reservationsEmail,
      helpline,
      whatsapp,
      officeAddress,
      logoDark: "/safari/images/fairmont-logo-dark.png",
      logoLight: "/safari/images/fairmont-logo-light.png",
      favicon: "/safari/images/fairmont-favicon.png",
    },
    emailjs: {
      publicKey: emailJsPublicKey,
      serviceId: emailJsServiceId,
      templateId: emailJsTemplateId,
    },
    endpoints: {
      sendMail: "/api/crm/send-mail",
      deleteUser: "/api/crm/delete-user",
      updateUserPassword: "/api/crm/update-user-password",
      cronEmails: "/api/crm/cron-emails",
    },
  };

  const script = `window.FAIRMONT_CRM_CONFIG = ${JSON.stringify(
    configPayload
  )};
window.getFairmontVerifyBaseUrl = function () {
  var cfgUrl = window.FAIRMONT_CRM_CONFIG && window.FAIRMONT_CRM_CONFIG.brand && window.FAIRMONT_CRM_CONFIG.brand.siteUrl;
  return cfgUrl || window.location.origin;
};
window.getMailEndpoint = function () {
  return "/api/crm/send-mail";
};
window.initFairmontFirebase = function () {
  var cfg = window.FAIRMONT_CRM_CONFIG;
  if (!cfg || !cfg.firebaseConfigured) {
    console.warn("[Fairmont CRM] Firebase client config is not set. Add NEXT_PUBLIC_FIREBASE_* values in .env.local or Vercel environment variables.");
    return false;
  }
  if (typeof firebase === "undefined") return false;
  if (!firebase.apps.length) {
    firebase.initializeApp(cfg.firebase);
  }
  var dbId = cfg.firebase && cfg.firebase.databaseId;
  if (dbId && dbId !== "(default)" && !firebase._fciFirestoreWrapped && typeof firebase.firestore === "function") {
    var origFirestore = firebase.firestore;
    var wrappedFirestore = function (appArg) {
      var targetApp = appArg || firebase.app();
      if (targetApp && targetApp._fciNamedCompatDb) {
        return targetApp._fciNamedCompatDb;
      }
      var compatDefault = origFirestore.apply(firebase, arguments);
      if (targetApp && typeof targetApp._getService === "function" && compatDefault && typeof compatDefault.constructor === "function") {
        try {
          var namedDelegate = targetApp._getService("firestore", dbId);
          if (namedDelegate && namedDelegate._databaseId) {
            var namedCompat = new compatDefault.constructor(targetApp, namedDelegate, compatDefault._persistenceProvider);
            targetApp._fciNamedCompatDb = namedCompat;
            return namedCompat;
          }
        } catch (err) {
          console.warn("[Fairmont CRM] Named Firestore fallback:", err);
        }
      }
      return compatDefault;
    };
    Object.keys(origFirestore).forEach(function (k) {
      wrappedFirestore[k] = origFirestore[k];
    });
    firebase.firestore = wrappedFirestore;
    firebase._fciFirestoreWrapped = true;
  }
  return true;
};
window.showFairmontConfigNoticeIfMissing = function () {
  var cfg = window.FAIRMONT_CRM_CONFIG;
  if (cfg && cfg.firebaseConfigured) return;
  if (document.getElementById("fci-config-notice")) return;
  var bar = document.createElement("div");
  bar.id = "fci-config-notice";
  bar.style.cssText = "position:fixed;bottom:16px;right:16px;z-index:99999;max-width:420px;background:#0f0f0f;color:#f8f7f5;border:1px solid #8e795e;padding:14px 16px;border-radius:10px;font-family:Inter,sans-serif;font-size:12px;line-height:1.5;box-shadow:0 16px 40px rgba(0,0,0,0.35);";
  bar.innerHTML = "<div style='display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:4px;'><strong style='color:#d4bc9c;letter-spacing:0.08em;text-transform:uppercase;font-size:11px;'>Fairmont CRM Setup Required</strong><button type='button' onclick='this.closest(\\"#fci-config-notice\\").remove()' style='background:none;border:none;color:#999;cursor:pointer;font-size:16px;line-height:1;'>&times;</button></div><div>Firebase keys (<code>NEXT_PUBLIC_FIREBASE_*</code>) are not configured yet. Add your Firebase Web App credentials in <code>.env.local</code> or Vercel Environment Variables to connect live database &amp; auth.</div>";
  document.body.appendChild(bar);
};
if (typeof document !== "undefined") {
  document.addEventListener("DOMContentLoaded", function () {
    if (window.FAIRMONT_CRM_CONFIG && !window.FAIRMONT_CRM_CONFIG.firebaseConfigured) {
      window.showFairmontConfigNoticeIfMissing();
    }
  });
}
`;

  return new NextResponse(script, {
    status: 200,
    headers: {
      "Content-Type": "application/javascript; charset=utf-8",
      "Cache-Control": "no-store, max-age=0",
    },
  });
}
