import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createSmtpTransport,
  extractFirestoreString,
  firestoreQueryEquals,
  getFirestoreDatabaseId,
  getGoogleAccessToken,
  getMailReplyTo,
  getMailSender,
  getServiceAccount,
  isSmtpConfigured,
  isStrictSingleEmail,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

type VoucherTypeKey = "movie" | "holiday" | "savings";

const TYPE_META: Record<
  VoucherTypeKey,
  { prefix: string; label: string; benefit: string }
> = {
  savings: {
    prefix: "SAV",
    label: "Holiday Savings Coupon",
    benefit: "₹10,000 Off International / ₹5,000 Off Domestic Holiday Package",
  },
  holiday: {
    prefix: "HOL",
    label: "Holiday Gift Voucher",
    benefit: "2 Nights Complimentary Studio Stay (2 Adults & 2 Kids <8 yrs)",
  },
  movie: {
    prefix: "MOV",
    label: "Movie Privilege Voucher",
    benefit: "Up to ₹500 Off Movie Tickets (Mon–Thu)",
  },
};

function escHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function generateVoucherCode(prefix: string): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789";
  let result = "";
  for (let i = 0; i < 8; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return `FCI-${prefix}-${result}`;
}

function generateVoucherRecordId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `VCH-${y}${m}${d}-${rand}`;
}

interface FirestoreFieldVal {
  stringValue?: string;
  arrayValue?: { values?: FirestoreFieldVal[] };
  mapValue?: { fields?: Record<string, FirestoreFieldVal> };
}

interface FirestoreDoc {
  name?: string;
  fields?: Record<string, FirestoreFieldVal>;
}

function extractCodesMap(doc: FirestoreDoc): Record<string, string> {
  const mapFields = doc.fields?.codes?.mapValue?.fields || {};
  const out: Record<string, string> = {};
  for (const [k, v] of Object.entries(mapFields)) {
    if (v?.stringValue) out[k] = v.stringValue;
  }
  return out;
}

function extractStringList(doc: FirestoreDoc, field: string): string[] {
  const arr = doc.fields?.[field]?.arrayValue?.values;
  if (!Array.isArray(arr)) return [];
  return arr.map((v) => v.stringValue || "").filter(Boolean);
}

async function saveVoucherToFirestore(params: {
  projectId: string;
  token: string;
  voucherId: string;
  name: string;
  email: string;
  phone: string;
  phoneNormalized: string;
  customerType: "Member" | "Non-Member";
  memberId: string;
  selectedTypes: VoucherTypeKey[];
  codes: Record<string, string>;
  codeList: string[];
  issueDate: string;
  expiryDate: string;
}): Promise<boolean> {
  const dbId = encodeURIComponent(getFirestoreDatabaseId());
  const url = `https://firestore.googleapis.com/v1/projects/${encodeURIComponent(
    params.projectId
  )}/databases/${dbId}/documents/vouchers/${encodeURIComponent(params.voucherId)}`;

  const codesFields: Record<string, { stringValue: string }> = {};
  for (const [k, v] of Object.entries(params.codes)) {
    codesFields[k] = { stringValue: v };
  }

  const fields: Record<string, unknown> = {
    voucherId: { stringValue: params.voucherId },
    name: { stringValue: params.name },
    email: { stringValue: params.email },
    phone: { stringValue: params.phone },
    phoneNormalized: { stringValue: params.phoneNormalized },
    customerType: { stringValue: params.customerType },
    selectedTypes: {
      arrayValue: {
        values: params.selectedTypes.map((t) => ({ stringValue: t })),
      },
    },
    codeList: {
      arrayValue: {
        values: params.codeList.map((c) => ({ stringValue: c })),
      },
    },
    codes: {
      mapValue: {
        fields: codesFields,
      },
    },
    issueDate: { stringValue: params.issueDate },
    expiryDate: { stringValue: params.expiryDate },
    status: { stringValue: "active" },
    actionType: { stringValue: "website_self_claim" },
    createdBy: { stringValue: "WEB_PORTAL" },
    createdByName: { stringValue: "Website Instant Voucher" },
    createdAt: { timestampValue: new Date().toISOString() },
  };

  if (params.memberId) {
    fields.memberId = { stringValue: params.memberId };
  }

  const res = await fetch(url, {
    method: "PATCH",
    headers: {
      Authorization: `Bearer ${params.token}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ fields }),
  });

  if (!res.ok) {
    const errTxt = await res.text().catch(() => "");
    console.error("Firestore voucher write error:", res.status, errTxt);
  }
  return res.ok;
}

function buildPublicVoucherEmailHtml(params: {
  voucherId: string;
  name: string;
  customerType: string;
  selectedTypes: VoucherTypeKey[];
  codes: Record<string, string>;
  issueDate: string;
  expiryDate: string;
  contactEmail: string;
}): string {
  const rows = params.selectedTypes
    .map((typeKey) => {
      const meta = TYPE_META[typeKey];
      const code = params.codes[typeKey] || "";
      return `
        <tr>
          <td style="padding:12px 14px;border-bottom:1px solid #e6dfd3;color:#141b2d;font-size:13px;">
            <strong>${escHtml(meta.label)}</strong><br/>
            <span style="color:#64748b;font-size:11px;">${escHtml(meta.benefit)}</span>
          </td>
          <td style="padding:12px 14px;border-bottom:1px solid #e6dfd3;font-family:monospace;font-size:15px;font-weight:700;color:#0f6b5e;letter-spacing:1.5px;white-space:nowrap;">
            ${escHtml(code)}
          </td>
        </tr>
      `;
    })
    .join("");

  return `
    <div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;background:#ffffff;border:1px solid #e6dfd3;border-radius:14px;overflow:hidden;color:#141b2d;">
      <div style="background:linear-gradient(135deg,#141b2d,#1e2942);padding:30px 24px;text-align:center;border-bottom:2px solid #b08d57;">
        <div style="color:#d6b884;font-size:11px;text-transform:uppercase;letter-spacing:3px;margin-bottom:6px;">Fairmont Club International</div>
        <h1 style="color:#ffffff;margin:0;font-size:22px;font-weight:700;letter-spacing:1px;">Your Privilege Voucher Pass</h1>
        <p style="color:#cbd5e1;margin:8px 0 0;font-size:12px;">Pass ID: ${escHtml(params.voucherId)} &bull; ${escHtml(params.customerType)}</p>
      </div>

      <div style="padding:28px 24px;">
        <h2 style="margin:0 0 12px;font-size:18px;color:#141b2d;">Dear ${escHtml(params.name)},</h2>
        <p style="font-size:14px;line-height:1.65;color:#475569;margin:0 0 18px;">
          Thank you for claiming your exclusive <strong>Fairmont Club International</strong> privilege voucher${params.selectedTypes.length > 1 ? "s" : ""}. Save your voucher code${params.selectedTypes.length > 1 ? "s" : ""} below and present them when requesting a reservation.
        </p>

        <div style="background:#faf8f4;border:1px solid #e6dfd3;border-radius:10px;overflow:hidden;margin:20px 0;">
          <table style="width:100%;border-collapse:collapse;">
            <thead>
              <tr style="background:#141b2d;">
                <th style="padding:10px 14px;text-align:left;color:#f0dfc2;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;">Voucher Benefit</th>
                <th style="padding:10px 14px;text-align:left;color:#f0dfc2;font-size:11px;text-transform:uppercase;letter-spacing:1.2px;">Voucher Code</th>
              </tr>
            </thead>
            <tbody>${rows}</tbody>
          </table>
        </div>

        <div style="background:#eef6f4;border:1px solid #bbf7d0;border-radius:8px;padding:12px 16px;font-size:12px;color:#0f6b5e;margin-bottom:18px;">
          <strong>Issued On:</strong> ${escHtml(params.issueDate)} &nbsp;|&nbsp; <strong>Valid Until:</strong> ${escHtml(params.expiryDate)}
        </div>

        <p style="font-size:13px;color:#475569;line-height:1.6;margin:0 0 14px;">
          To verify or submit a redemption request anytime, visit <a href="https://fairmontclub.com/vouchers" style="color:#0f6b5e;font-weight:700;">fairmontclub.com/vouchers</a> or reply to <a href="mailto:${escHtml(params.contactEmail)}" style="color:#0f6b5e;font-weight:700;">${escHtml(params.contactEmail)}</a>.
        </p>

        <p style="font-size:11px;color:#94a3b8;line-height:1.55;margin:16px 0 0;border-top:1px solid #e6dfd3;padding-top:12px;">
          <strong>Key Terms:</strong> 1-year validity from date of issuance. Holiday accommodation accommodates 2 adults &amp; 2 kids under 8 yrs (off-peak subject to availability; 15 working days prior notice; movie tickets Mon–Thu max ₹500 with 7 days notice).
        </p>
      </div>

      <div style="background:#faf8f4;padding:16px 24px;text-align:center;border-top:1px solid #e6dfd3;">
        <p style="font-size:11px;color:#64748b;margin:0;line-height:1.6;">
          <strong>Fairmont Club International</strong><br/>
          (A Unit of Accor Club and Fivestar Alliance Private Limited)<br/>
          LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, UP-201301<br/>
          ${escHtml(params.contactEmail)}
        </p>
      </div>
    </div>
  `;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "unknown";

    // Strict IP burst rate limit: max 5 claims per 15 mins
    const ipRate = checkRateLimit(`voucher-claim-ip:${ip}`, 5, 15 * 60_000);
    if (!ipRate.allowed) {
      return NextResponse.json(
        {
          error:
            "Too many voucher requests from your network. Please wait a few minutes before trying again.",
        },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      name?: string;
      email?: string;
      phone?: string;
      customerType?: string;
      memberId?: string;
      selectedTypes?: string[];
      acceptedTerms?: boolean;
      website?: string; // Honeypot trap
      formLoadedAt?: number;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    // Bot protection 1: Honeypot check
    if (body.website && String(body.website).trim().length > 0) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    // Bot protection 2: Minimum human fill time (1.2 seconds)
    if (
      typeof body.formLoadedAt === "number" &&
      Date.now() - body.formLoadedAt < 1200
    ) {
      return NextResponse.json(
        { error: "Please take a moment to review your details before submitting." },
        { status: 400 }
      );
    }

    const name = String(body.name || "").trim().slice(0, 150);
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim().slice(0, 30);
    const digits = phone.replace(/\D/g, "");
    const phoneNormalized = digits.length >= 10 ? digits.slice(-10) : digits;
    const customerType: "Member" | "Non-Member" =
      String(body.customerType || "").toLowerCase() === "member"
        ? "Member"
        : "Non-Member";
    const memberId =
      customerType === "Member"
        ? String(body.memberId || "").trim().slice(0, 50)
        : "";

    const rawSelected = Array.isArray(body.selectedTypes)
      ? body.selectedTypes
      : ["savings", "holiday"];
    const validKeys: VoucherTypeKey[] = ["savings", "holiday", "movie"];
    const selectedTypes = rawSelected.filter((t): t is VoucherTypeKey =>
      validKeys.includes(t as VoucherTypeKey)
    );
    const finalSelectedTypes: VoucherTypeKey[] =
      selectedTypes.length > 0 ? selectedTypes : ["savings"];

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!isStrictSingleEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (phoneNormalized.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }
    if (customerType === "Member" && !memberId) {
      return NextResponse.json(
        { error: "Please enter your Membership ID." },
        { status: 400 }
      );
    }
    if (!body.acceptedTerms) {
      return NextResponse.json(
        { error: "Please accept the Voucher Terms & Conditions." },
        { status: 400 }
      );
    }

    // Per-email rate limit (blocks email bombing loops)
    const emailRate = checkRateLimit(
      `voucher-claim-email:${email}`,
      2,
      60 * 60_000
    );
    if (!emailRate.allowed) {
      return NextResponse.json(
        {
          error:
            "A voucher request for this email was already processed recently. Use 'Check Voucher' to view your active codes.",
        },
        { status: 429 }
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

    // Duplicate Check in Firestore (prevents farming multiple free vouchers per phone or email)
    const [existingByPhone, existingByEmail] = await Promise.all([
      firestoreQueryEquals(
        sa.project_id,
        token,
        "vouchers",
        "phoneNormalized",
        phoneNormalized
      ),
      firestoreQueryEquals(sa.project_id, token, "vouchers", "email", email),
    ]);

    const existingList = (
      existingByPhone.length > 0 ? existingByPhone : existingByEmail
    ) as unknown as FirestoreDoc[];
    const activeExisting = existingList.find((doc) => {
      const st =
        extractFirestoreString(
          doc as Parameters<typeof extractFirestoreString>[0],
          "status"
        ) || "active";
      return st.toLowerCase() === "active";
    });

    if (activeExisting) {
      const existingVoucherId =
        extractFirestoreString(
          activeExisting as Parameters<typeof extractFirestoreString>[0],
          "voucherId"
        ) ||
        activeExisting.name?.split("/").pop() ||
        "";
      const existingCodes = extractCodesMap(activeExisting);
      const existingTypes = extractStringList(activeExisting, "selectedTypes");
      const existingIssueDate = extractFirestoreString(
        activeExisting as Parameters<typeof extractFirestoreString>[0],
        "issueDate"
      );
      const existingExpiryDate = extractFirestoreString(
        activeExisting as Parameters<typeof extractFirestoreString>[0],
        "expiryDate"
      );
      const existingName = extractFirestoreString(
        activeExisting as Parameters<typeof extractFirestoreString>[0],
        "name"
      );
      const existingCustomerType =
        extractFirestoreString(
          activeExisting as Parameters<typeof extractFirestoreString>[0],
          "customerType"
        ) || "Non-Member";

      return NextResponse.json({
        ok: true,
        alreadyIssued: true,
        emailSent: false,
        voucher: {
          voucherId: existingVoucherId,
          name: existingName || name,
          customerType: existingCustomerType,
          selectedTypes: existingTypes,
          codes: existingCodes,
          codeList: Object.values(existingCodes),
          issueDate: existingIssueDate,
          expiryDate: existingExpiryDate,
          status: "active",
        },
      });
    }

    // Mint fresh codes
    const voucherId = generateVoucherRecordId();
    const codes: Record<string, string> = {};
    const codeList: string[] = [];
    for (const key of finalSelectedTypes) {
      const code = generateVoucherCode(TYPE_META[key].prefix);
      codes[key] = code;
      codeList.push(code);
    }

    const now = new Date();
    const expiry = new Date(now);
    expiry.setFullYear(expiry.getFullYear() + 1);

    const issueDate = now.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });
    const expiryDate = expiry.toLocaleDateString("en-IN", {
      day: "numeric",
      month: "long",
      year: "numeric",
    });

    const saved = await saveVoucherToFirestore({
      projectId: sa.project_id,
      token,
      voucherId,
      name,
      email,
      phone,
      phoneNormalized,
      customerType,
      memberId,
      selectedTypes: finalSelectedTypes,
      codes,
      codeList,
      issueDate,
      expiryDate,
    });

    if (!saved) {
      return NextResponse.json(
        { error: "Could not save your generated voucher. Please try again." },
        { status: 500 }
      );
    }

    let emailSent = false;
    if (isSmtpConfigured()) {
      try {
        const transport = createSmtpTransport();
        const salesCopy = getMailReplyTo();
        const labels = finalSelectedTypes.map((k) => TYPE_META[k].label);
        const subject = `Your Fairmont Club International Voucher${
          labels.length > 1 ? "s" : ""
        } — ${labels.join(" + ")}`;

        await transport.sendMail({
          from: getMailSender(),
          replyTo: salesCopy,
          to: email,
          bcc:
            isStrictSingleEmail(salesCopy) &&
            salesCopy.toLowerCase() !== email.toLowerCase()
              ? salesCopy
              : undefined,
          subject,
          html: buildPublicVoucherEmailHtml({
            voucherId,
            name,
            customerType,
            selectedTypes: finalSelectedTypes,
            codes,
            issueDate,
            expiryDate,
            contactEmail: salesCopy,
          }),
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn("Public instant voucher email failed:", mailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      alreadyIssued: false,
      emailSent,
      voucher: {
        voucherId,
        name,
        customerType,
        selectedTypes: finalSelectedTypes,
        codes,
        codeList,
        issueDate,
        expiryDate,
        status: "active",
      },
    });
  } catch (err) {
    console.error("POST /api/vouchers/generate error:", err);
    return NextResponse.json(
      { error: "Unable to generate voucher right now. Please try again." },
      { status: 500 }
    );
  }
}
