import { NextRequest, NextResponse } from "next/server";
import {
  createSmtpTransport,
  extractFirestoreString,
  extractFirestoreTimestampMs,
  firestorePatchFields,
  firestoreQueryEquals,
  getGoogleAccessToken,
  getMailReplyTo,
  getMailSender,
  getServiceAccount,
  isSmtpConfigured,
  isStrictSingleEmail,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function isCronAuthorized(req: NextRequest): boolean {
  const configured = process.env.CRON_SECRET?.trim();
  if (!configured) return false;

  const authHeader = req.headers.get("authorization") || "";
  if (authHeader === `Bearer ${configured}`) return true;

  const customHeader = req.headers.get("x-cron-secret") || "";
  if (customHeader === configured) return true;

  const querySecret = req.nextUrl.searchParams.get("secret") || "";
  if (querySecret === configured) return true;

  return false;
}

async function runCronHandler(req: NextRequest) {
  if (!isCronAuthorized(req)) {
    return NextResponse.json(
      { status: "error", message: "Unauthorized cron trigger (set CRON_SECRET)." },
      { status: 403 }
    );
  }

  const sa = getServiceAccount();
  if (!sa) {
    return NextResponse.json(
      {
        status: "error",
        message:
          "Firebase Service Account is not configured (FIREBASE_SERVICE_ACCOUNT_JSON).",
      },
      { status: 503 }
    );
  }

  if (!isSmtpConfigured()) {
    return NextResponse.json(
      {
        status: "error",
        message:
          "SMTP mail server is not configured (SMTP_HOST, SMTP_USER, SMTP_PASS).",
      },
      { status: 503 }
    );
  }

  try {
    const token = await getGoogleAccessToken(sa);
    const transporter = createSmtpTransport();
    const sender = getMailSender();
    const replyTo = getMailReplyTo();
    const supportEmail =
      process.env.SMTP_FROM_EMAIL?.trim() || "sales@fairmontclub.com";

    const nowMs = Date.now();
    let processed = 0;
    let failed = 0;

    // 1. Scheduled welcome/credential emails
    const emailDocs = await firestoreQueryEquals(
      sa.project_id,
      token,
      "scheduled_emails",
      "status",
      "pending"
    );

    for (const doc of emailDocs) {
      const id = doc.name.split("/").pop() || "";
      const to = extractFirestoreString(doc, "to");
      const subject = extractFirestoreString(doc, "subject");
      const html = extractFirestoreString(doc, "html");
      const sendAfterMs = extractFirestoreTimestampMs(doc, "send_after");

      if (!isStrictSingleEmail(to) || (sendAfterMs && sendAfterMs > nowMs)) continue;

      try {
        await transporter.sendMail({ from: sender, replyTo, to, subject, html });
        await firestorePatchFields(sa.project_id, token, `scheduled_emails/${id}`, {
          status: "sent",
          sentAt: "SERVER_TIMESTAMP",
        });
        processed += 1;
      } catch {
        failed += 1;
      }
    }

    // 2. 15-day Membership Agreement auto-forwarding
    const agrDocs = await firestoreQueryEquals(
      sa.project_id,
      token,
      "agreements",
      "forwardStatus",
      "scheduled"
    );

    for (const doc of agrDocs) {
      const id = doc.name.split("/").pop() || "";
      const agrId = extractFirestoreString(doc, "agreementId") || id;
      const to = extractFirestoreString(doc, "email");
      const fullName = extractFirestoreString(doc, "fullName") || "Valued Member";
      const memberId = extractFirestoreString(doc, "memberId");
      const packageName = extractFirestoreString(doc, "packageName");
      const pdfUrl = extractFirestoreString(doc, "pdfUrl");
      const forwardMs = extractFirestoreTimestampMs(doc, "forwardTimestamp");

      if (!isStrictSingleEmail(to) || (forwardMs && forwardMs > nowMs)) continue;

      const subject = `Fairmont Club International Membership Agreement — ${agrId}`;
      const html = `<div style="font-family:Inter,Arial,sans-serif;max-width:640px;margin:0 auto;color:#0f0f0f;background:#ffffff;border:1px solid #e5e2dc;">
        <div style="background:#000000;padding:30px 24px;text-align:center;">
          <h1 style="color:#ffffff;margin:0 0 8px 0;font-size:22px;letter-spacing:0.14em;text-transform:uppercase;">Fairmont Club International</h1>
          <p style="color:#8e795e;margin:0;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;">Your Membership Agreement</p>
        </div>
        <div style="padding:28px 24px;">
          <h2 style="color:#0f0f0f;margin:0 0 16px 0;">Dear ${fullName},</h2>
          <p style="line-height:1.6;font-size:14px;color:#444444;">
            Thank you for choosing <strong>Fairmont Club International</strong>. Please find enclosed your signed Membership Agreement (ID: <strong>${agrId}</strong>).
          </p>
          <div style="background:#f8f7f5;border:1px solid #e5e2dc;margin:20px 0;padding:16px;">
            <table style="width:100%;border-collapse:collapse;">
              <tr><td style="padding:6px 0;font-size:13px;color:#666666;width:40%;">Member ID:</td><td style="padding:6px 0;font-size:13px;font-weight:700;color:#0f0f0f;">${memberId}</td></tr>
              <tr><td style="padding:6px 0;font-size:13px;color:#666666;">Package:</td><td style="padding:6px 0;font-size:13px;font-weight:700;color:#0f0f0f;">${packageName}</td></tr>
              <tr><td style="padding:6px 0;font-size:13px;color:#666666;">Agreement ID:</td><td style="padding:6px 0;font-size:13px;color:#141414;">${agrId}</td></tr>
            </table>
          </div>
          ${
            pdfUrl
              ? `<p style="margin:20px 0;"><a href="${pdfUrl}" style="display:inline-block;padding:12px 24px;background:#8e795e;color:#ffffff;text-decoration:none;font-weight:600;font-size:13px;letter-spacing:0.1em;text-transform:uppercase;">View &amp; Download Agreement PDF</a></p>`
              : ""
          }
          <p style="font-size:13px;color:#666666;margin-top:16px;">For member concierge support, contact <a href="mailto:${supportEmail}" style="color:#8e795e;">${supportEmail}</a></p>
        </div>
        <div style="background:#f8f7f5;padding:16px 24px;text-align:center;border-top:1px solid #e5e2dc;">
          <p style="font-size:12px;color:#666666;margin:0;">Warm regards,<br><strong>Fairmont Club International</strong><br>${supportEmail}</p>
        </div>
      </div>`;

      const attachments: Array<{
        filename: string;
        content: Buffer;
        contentType: string;
      }> = [];
      if (pdfUrl && pdfUrl.startsWith("https://")) {
        try {
          const pdfRes = await fetch(pdfUrl);
          if (pdfRes.ok) {
            const arr = await pdfRes.arrayBuffer();
            attachments.push({
              filename: `Fairmont_Club_Agreement_${memberId || "Member"}_${agrId}.pdf`,
              content: Buffer.from(arr),
              contentType: "application/pdf",
            });
          }
        } catch {
          // Send link without binary attachment if remote fetch fails
        }
      }

      try {
        await transporter.sendMail({
          from: sender,
          replyTo,
          to,
          subject,
          html,
          attachments,
        });
        await firestorePatchFields(sa.project_id, token, `agreements/${id}`, {
          forwardStatus: "sent",
          forwardSentAt: "SERVER_TIMESTAMP",
        });
        processed += 1;
      } catch {
        failed += 1;
      }
    }

    return NextResponse.json(
      {
        status: "success",
        processed,
        failed,
        timestamp: new Date().toISOString(),
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Cron email processing failed.";
    return NextResponse.json(
      { status: "error", message },
      { status: 500 }
    );
  }
}

export async function GET(req: NextRequest) {
  return runCronHandler(req);
}

export async function POST(req: NextRequest) {
  return runCronHandler(req);
}
