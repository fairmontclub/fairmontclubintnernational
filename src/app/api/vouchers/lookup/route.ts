import { NextRequest, NextResponse } from "next/server";
import {
  extractFirestoreString,
  firestoreQueryEquals,
  getFirestoreDatabaseId,
  getGoogleAccessToken,
  getServiceAccount,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

interface FirestoreFieldValue {
  stringValue?: string;
  timestampValue?: string;
  arrayValue?: {
    values?: FirestoreFieldValue[];
  };
  mapValue?: {
    fields?: Record<string, FirestoreFieldValue>;
  };
}

interface FirestoreDoc {
  name?: string;
  fields?: Record<string, FirestoreFieldValue>;
}

function extractStringArray(doc: FirestoreDoc, field: string): string[] {
  const vals = doc.fields?.[field]?.arrayValue?.values;
  if (!Array.isArray(vals)) return [];
  return vals
    .map((v) => v.stringValue || "")
    .filter((s) => s.length > 0);
}

function extractStringMap(doc: FirestoreDoc, field: string): Record<string, string> {
  const mapFields = doc.fields?.[field]?.mapValue?.fields;
  if (!mapFields || typeof mapFields !== "object") return {};
  const result: Record<string, string> = {};
  for (const [k, v] of Object.entries(mapFields)) {
    if (v?.stringValue) result[k] = v.stringValue;
  }
  return result;
}

function maskEmail(email: string): string {
  const parts = email.split("@");
  if (parts.length !== 2) return "";
  const [local, domain] = parts;
  if (local.length <= 2) return `${local[0] || "*"}***@${domain}`;
  return `${local.slice(0, 2)}${"*".repeat(Math.min(4, local.length - 2))}@${domain}`;
}

function maskPhone(phone: string): string {
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 4) return "****";
  return `******${digits.slice(-4)}`;
}

async function queryVouchersByCode(
  projectId: string,
  token: string,
  code: string
): Promise<FirestoreDoc[]> {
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
        from: [{ collectionId: "vouchers" }],
        where: {
          fieldFilter: {
            field: { fieldPath: "codeList" },
            op: "ARRAY_CONTAINS",
            value: { stringValue: code },
          },
        },
      },
    }),
  });

  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Firestore code query failed (${res.status}): ${errText}`);
  }

  const rows = (await res.json()) as Array<{ document?: FirestoreDoc }>;
  return rows.filter((r) => r.document).map((r) => r.document!);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      query?: string;
      mode?: "phone" | "code" | "auto";
    } | null;

    const rawQuery = String(body?.query || "").trim();
    const mode = body?.mode || "auto";

    if (!rawQuery) {
      return NextResponse.json(
        { error: "Please enter a 10-digit mobile number or voucher code." },
        { status: 400 }
      );
    }

    const sa = getServiceAccount();
    if (!sa) {
      return NextResponse.json(
        { error: "Voucher service temporarily unavailable." },
        { status: 500 }
      );
    }

    const token = await getGoogleAccessToken(sa);
    const upperCode = rawQuery.toUpperCase();
    const digitsOnly = rawQuery.replace(/\D/g, "");
    const looksLikeCode =
      mode === "code" ||
      (mode === "auto" &&
        (upperCode.startsWith("FCI-") || /[A-Z]/.test(upperCode)));

    let docs: FirestoreDoc[] = [];

    if (looksLikeCode) {
      if (upperCode.length < 6) {
        return NextResponse.json(
          { error: "Please enter a complete voucher code (e.g. FCI-HOL-XXXXXX)." },
          { status: 400 }
        );
      }
      docs = await queryVouchersByCode(sa.project_id, token, upperCode);
    } else {
      if (digitsOnly.length < 10) {
        return NextResponse.json(
          { error: "Please enter a valid 10-digit mobile number." },
          { status: 400 }
        );
      }
      const phoneNormalized = digitsOnly.slice(-10);
      docs = (await firestoreQueryEquals(
        sa.project_id,
        token,
        "vouchers",
        "phoneNormalized",
        phoneNormalized
      )) as unknown as FirestoreDoc[];
    }

    const vouchers = docs
      .map((doc) => {
        const docFields = doc.fields || {};
        const docIdFromPath = doc.name?.split("/").pop() || "";
        const voucherId =
          extractFirestoreString(
            doc as Parameters<typeof extractFirestoreString>[0],
            "voucherId"
          ) || docIdFromPath;
        const name = extractFirestoreString(
          doc as Parameters<typeof extractFirestoreString>[0],
          "name"
        );
        const email = extractFirestoreString(
          doc as Parameters<typeof extractFirestoreString>[0],
          "email"
        );
        const phone = extractFirestoreString(
          doc as Parameters<typeof extractFirestoreString>[0],
          "phone"
        );
        const customerType =
          extractFirestoreString(
            doc as Parameters<typeof extractFirestoreString>[0],
            "customerType"
          ) || "Non-Member";
        const issueDate = extractFirestoreString(
          doc as Parameters<typeof extractFirestoreString>[0],
          "issueDate"
        );
        const expiryDate = extractFirestoreString(
          doc as Parameters<typeof extractFirestoreString>[0],
          "expiryDate"
        );
        const status =
          extractFirestoreString(
            doc as Parameters<typeof extractFirestoreString>[0],
            "status"
          ) || "active";
        const selectedTypes = extractStringArray(doc, "selectedTypes");
        const codeList = extractStringArray(doc, "codeList");
        const codes = extractStringMap(doc, "codes");
        const createdAtTs = docFields.createdAt?.timestampValue || "";

        return {
          voucherId,
          name,
          customerType,
          emailMasked: email ? maskEmail(email) : "",
          phoneMasked: phone ? maskPhone(phone) : "",
          selectedTypes,
          codes,
          codeList,
          issueDate,
          expiryDate,
          status,
          createdAt: createdAtTs,
        };
      })
      .sort((a, b) => Date.parse(b.createdAt || "0") - Date.parse(a.createdAt || "0"));

    return NextResponse.json({
      ok: true,
      count: vouchers.length,
      vouchers,
    });
  } catch (err) {
    console.error("POST /api/vouchers/lookup error:", err);
    return NextResponse.json(
      { error: "Unable to look up vouchers right now." },
      { status: 500 }
    );
  }
}
