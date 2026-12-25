import crypto from "crypto";
import fs from "fs";
import path from "path";
import nodemailer from "nodemailer";

export interface ServiceAccountConfig {
  project_id: string;
  private_key: string;
  client_email: string;
  token_uri?: string;
}

export function getServiceAccount(): ServiceAccountConfig | null {
  const inlineJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON?.trim();
  if (inlineJson) {
    try {
      const parsed = JSON.parse(inlineJson) as ServiceAccountConfig;
      if (parsed.project_id && parsed.private_key && parsed.client_email) {
        return {
          ...parsed,
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      return null;
    }
  }

  const filePath =
    process.env.FIREBASE_SERVICE_ACCOUNT_PATH?.trim() ||
    path.join(process.cwd(), "service_account.json");
  if (fs.existsSync(filePath)) {
    try {
      const raw = fs.readFileSync(filePath, "utf8");
      const parsed = JSON.parse(raw) as ServiceAccountConfig;
      if (parsed.project_id && parsed.private_key && parsed.client_email) {
        return {
          ...parsed,
          private_key: parsed.private_key.replace(/\\n/g, "\n"),
        };
      }
    } catch {
      return null;
    }
  }

  return null;
}

export async function getGoogleAccessToken(
  sa: ServiceAccountConfig
): Promise<string> {
  const tokenUri = sa.token_uri || "https://oauth2.googleapis.com/token";
  const now = Math.floor(Date.now() / 1000);

  const header = Buffer.from(
    JSON.stringify({ alg: "RS256", typ: "JWT" })
  ).toString("base64url");

  const payload = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      scope: [
        "https://www.googleapis.com/auth/datastore",
        "https://www.googleapis.com/auth/identitytoolkit",
        "https://www.googleapis.com/auth/firebase",
      ].join(" "),
      aud: tokenUri,
      iat: now,
      exp: now + 3600,
    })
  ).toString("base64url");

  const unsigned = `${header}.${payload}`;
  const signature = crypto
    .createSign("RSA-SHA256")
    .update(unsigned)
    .sign(sa.private_key, "base64url");

  const assertion = `${unsigned}.${signature}`;

  const res = await fetch(tokenUri, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion,
    }).toString(),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`OAuth token exchange failed (${res.status}): ${errText}`);
  }

  const data = (await res.json()) as { access_token?: string };
  if (!data.access_token) {
    throw new Error("Google OAuth response did not include an access_token.");
  }
  return data.access_token;
}

export function extractFirestoreString(
  doc: { fields?: Record<string, { stringValue?: string }> } | null | undefined,
  field: string
): string {
  return doc?.fields?.[field]?.stringValue || "";
}

export function extractFirestoreTimestampMs(
  doc: { fields?: Record<string, { timestampValue?: string }> } | null | undefined,
  field: string
): number {
  const ts = doc?.fields?.[field]?.timestampValue;
  if (!ts) return 0;
  const parsed = Date.parse(ts);
  return Number.isNaN(parsed) ? 0 : parsed;
}

export function encodeFirestoreValue(
  val: string | number | boolean | null | { timestamp: string }
): Record<string, unknown> {
  if (val === "SERVER_TIMESTAMP") {
    return { timestampValue: new Date().toISOString() };
  }
  if (val && typeof val === "object" && "timestamp" in val) {
    return { timestampValue: val.timestamp };
  }
  if (val === null) return { nullValue: null };
  if (typeof val === "boolean") return { booleanValue: val };
  if (typeof val === "number") {
    return Number.isInteger(val)
      ? { integerValue: String(val) }
      : { doubleValue: val };
  }
  return { stringValue: String(val) };
}

export async function firestoreSetDoc(
  projectId: string,
  token: string,
  docPath: string,
  fields: Record<string, string | number | boolean | null | { timestamp: string }>
) {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbId}/documents/${docPath}`;

  const encoded: Record<string, unknown> = {};
  for (const [k, v] of Object.entries(fields)) {
    encoded[k] = encodeFirestoreValue(v);
  }

  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields: encoded }),
  });
  return res.ok;
}

export async function firestoreListCollection(
  projectId: string,
  token: string,
  collectionId: string,
  pageSize = 100
) {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbId}/documents/${encodeURIComponent(
    collectionId
  )}?pageSize=${pageSize}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!res.ok) return [];
  const data = (await res.json()) as {
    documents?: Array<{ name: string; fields?: Record<string, Record<string, unknown>> }>;
  };
  return data.documents || [];
}

export function createFirebaseCustomToken(
  sa: ServiceAccountConfig,
  uid: string,
  claims: Record<string, string | boolean>
): string {
  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "RS256", typ: "JWT" })
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      iss: sa.client_email,
      sub: sa.client_email,
      aud: "https://identitytoolkit.googleapis.com/google.identity.identitytoolkit.v1.IdentityToolkit",
      iat: now,
      exp: now + 3600,
      uid,
      claims,
    })
  ).toString("base64url");

  const unsigned = `${header}.${payload}`;
  const signature = crypto
    .createSign("RSA-SHA256")
    .update(unsigned)
    .sign(sa.private_key, "base64url");

  return `${unsigned}.${signature}`;
}

export function getFirestoreDatabaseId(): string {
  return process.env.NEXT_PUBLIC_FIREBASE_DATABASE_ID?.trim() || "(default)";
}

export async function firestoreGetDoc(
  projectId: string,
  token: string,
  docPath: string
) {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbId}/documents/${docPath}`;

  const res = await fetch(url, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (res.status === 404) return null;
  if (!res.ok) {
    const text = await res.text();
    throw new Error(`Firestore GET failed (${res.status}): ${text}`);
  }
  return res.json();
}

export async function firestoreDeleteDoc(
  projectId: string,
  token: string,
  docPath: string
) {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbId}/documents/${docPath}`;

  const res = await fetch(url, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${token}` },
  });
  return { ok: res.ok || res.status === 404, status: res.status };
}

export async function firestorePatchFields(
  projectId: string,
  token: string,
  docPath: string,
  fields: Record<string, string | "SERVER_TIMESTAMP">
) {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const mask = Object.keys(fields)
    .map((k) => `updateMask.fieldPaths=${encodeURIComponent(k)}`)
    .join("&");
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbId}/documents/${docPath}?${mask}`;

  const encoded: Record<string, { stringValue?: string; timestampValue?: string }> = {};
  for (const [k, v] of Object.entries(fields)) {
    if (v === "SERVER_TIMESTAMP") {
      encoded[k] = { timestampValue: new Date().toISOString() };
    } else {
      encoded[k] = { stringValue: String(v) };
    }
  }

  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields: encoded }),
  });

  return res.ok;
}

export async function firestoreQueryEquals(
  projectId: string,
  token: string,
  collectionId: string,
  fieldPath: string,
  stringValue: string
) {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    projectId
  )}/databases/${dbId}/documents:runQuery`;

  const res = await fetch(url, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId }],
        where: {
          fieldFilter: {
            field: { fieldPath },
            op: "EQUAL",
            value: { stringValue },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore query failed (${res.status}): ${errText}`);
  }

  const rows = (await res.json()) as Array<{ document?: { name: string; fields?: Record<string, never> } }>;
  return rows.filter((r) => r.document).map((r) => r.document!);
}

export async function authorizeAdminAction(params: {
  secret?: string;
  adminEmployeeId?: string;
  adminSessionId?: string;
  sa: ServiceAccountConfig;
  token: string;
}): Promise<boolean> {
  const configuredSecret = process.env.CRM_SHARED_SECRET?.trim();
  if (configuredSecret && params.secret && params.secret === configuredSecret) {
    return true;
  }

  const empId = params.adminEmployeeId?.trim().toUpperCase();
  const sessId = params.adminSessionId?.trim();
  if (!empId || !sessId) {
    return false;
  }

  try {
    const adminDoc = await firestoreGetDoc(
      params.sa.project_id,
      params.token,
      `admins/${encodeURIComponent(empId)}`
    );
    if (!adminDoc) return false;
    const status = extractFirestoreString(adminDoc, "status").toLowerCase();
    if (status === "inactive" || status === "suspended") return false;
    const role = extractFirestoreString(adminDoc, "role").toLowerCase();
    if (role !== "superadmin" && role !== "admin") return false;
    const activeSessionId = extractFirestoreString(adminDoc, "activeSessionId");
    return Boolean(activeSessionId && activeSessionId === sessId);
  } catch {
    return false;
  }
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST?.trim() &&
      process.env.SMTP_USER?.trim() &&
      process.env.SMTP_PASS?.trim()
  );
}

export function createSmtpTransport() {
  const host = process.env.SMTP_HOST?.trim();
  const port = Number(process.env.SMTP_PORT || "465");
  const secure =
    process.env.SMTP_SECURE !== undefined
      ? process.env.SMTP_SECURE === "true"
      : port === 465;
  const user = process.env.SMTP_USER?.trim();
  const pass = process.env.SMTP_PASS?.trim();

  if (!host || !user || !pass) {
    throw new Error(
      "SMTP mail server is not configured (set SMTP_HOST, SMTP_USER, SMTP_PASS)."
    );
  }

  return nodemailer.createTransport({
    host,
    port,
    secure,
    auth: { user, pass },
    connectionTimeout: 30_000,
    greetingTimeout: 30_000,
    socketTimeout: 60_000,
  });
}

export function isStrictSingleEmail(raw: string): boolean {
  const s = (raw || "").trim();
  if (!s || s.length > 200) return false;
  if (/[\s<>()\[\]\\,;:]/.test(s)) return false;
  const atParts = s.split("@");
  if (atParts.length !== 2) return false;
  return /^[a-zA-Z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-zA-Z0-9-]+(?:\.[a-zA-Z0-9-]+)+$/.test(s);
}

export function getMailReplyTo(): string {
  return process.env.SMTP_FROM_EMAIL?.trim() || "sales@fairmontclub.com";
}

export function getMailSender() {
  const fromName =
    process.env.SMTP_FROM_NAME?.trim() || "Fairmont Club International";
  const fromEmail =
    process.env.SMTP_FROM_EMAIL?.trim() || "sales@fairmontclub.com";
  return `"${fromName.replace(/"/g, "")}" <${fromEmail}>`;
}
