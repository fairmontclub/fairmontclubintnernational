import { NextRequest, NextResponse } from "next/server";
import {
  createSmtpTransport,
  firestoreSetDoc,
  getMailReplyTo,
  getMailSender,
  getServiceAccount,
  getGoogleAccessToken,
  isSmtpConfigured,
  isStrictSingleEmail,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function escHtml(str: string): string {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function generatePaymentId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 6).toUpperCase();
  return `FCI-PAY-${y}${m}${d}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      name?: string;
      email?: string;
      phone?: string;
      memberId?: string;
      purpose?: string;
      paymentMode?: string;
      amount?: number | string;
      currency?: string;
      transactionRef?: string;
      notes?: string;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const name = String(body.name || "").trim().slice(0, 150);
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim().slice(0, 30);
    const digits = phone.replace(/\D/g, "");
    const phoneNormalized = digits.length >= 10 ? digits.slice(-10) : digits;
    const memberId = String(body.memberId || "").trim().slice(0, 60);
    const purpose = String(body.purpose || "Holiday Membership").trim().slice(0, 100);
    const paymentMode = String(body.paymentMode || "UPI / QR Transfer").trim().slice(0, 80);
    const amount = Number(body.amount);
    const currency = String(body.currency || "INR").trim().toUpperCase().slice(0, 10) || "INR";
    const transactionRef = String(body.transactionRef || "").trim().slice(0, 120);
    const notes = String(body.notes || "").trim().slice(0, 1000);

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter the payer's full name." },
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
    if (!Number.isFinite(amount) || amount < 1 || amount > 10000000) {
      return NextResponse.json(
        { error: "Please enter a valid payment amount." },
        { status: 400 }
      );
    }

    const sa = getServiceAccount();
    if (!sa) {
      return NextResponse.json(
        { error: "Payment service is temporarily unavailable." },
        { status: 500 }
      );
    }

    const token = await getGoogleAccessToken(sa);
    const paymentId = generatePaymentId();

    const fields: Record<
      string,
      string | number | boolean | null | { timestamp: string }
    > = {
      paymentId,
      name,
      email,
      phone,
      phoneNormalized,
      purpose,
      paymentMode,
      amount,
      currency,
      status: "pending_verification",
      createdAt: "SERVER_TIMESTAMP",
    };

    if (memberId) fields.memberId = memberId;
    if (transactionRef) fields.transactionRef = transactionRef;
    if (notes) fields.notes = notes;

    const saved = await firestoreSetDoc(
      sa.project_id,
      token,
      `payment_requests/${encodeURIComponent(paymentId)}`,
      fields
    );

    if (!saved) {
      return NextResponse.json(
        { error: "Failed to record your payment notification. Please try again." },
        { status: 500 }
      );
    }

    let emailSent = false;
    if (isSmtpConfigured()) {
      try {
        const transport = createSmtpTransport();
        const adminCopy = getMailReplyTo();
        const formattedAmt = new Intl.NumberFormat("en-IN", {
          maximumFractionDigits: 2,
        }).format(amount);

        const html = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
            <div style="background:#141b2d;color:#faf8f4;padding:28px 32px;text-align:center;">
              <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#d6b884;">Fairmont Club International</div>
              <h2 style="margin:8px 0 0;font-weight:600;font-size:22px;">Payment Advice Recorded</h2>
            </div>
            <div style="padding:28px 32px;color:#334155;font-size:14px;line-height:1.7;">
              <p>Dear <strong>${escHtml(name)}</strong>,</p>
              <p>We have received your payment advice submission. Our accounts desk will verify your transaction and issue an official receipt from <strong>${escHtml(adminCopy)}</strong>.</p>
              <div style="background:#faf8f4;border:1px solid #e6dfd3;border-radius:10px;padding:18px 20px;margin:20px 0;">
                <div><strong>Payment Ref ID:</strong> ${escHtml(paymentId)}</div>
                <div><strong>Amount:</strong> ${escHtml(currency)} ${escHtml(formattedAmt)}</div>
                <div><strong>Purpose:</strong> ${escHtml(purpose)}</div>
                <div><strong>Mode:</strong> ${escHtml(paymentMode)}</div>
                ${memberId ? `<div><strong>Member / Agreement ID:</strong> ${escHtml(memberId)}</div>` : ""}
                ${transactionRef ? `<div><strong>UTR / Reference No:</strong> ${escHtml(transactionRef)}</div>` : ""}
                <div><strong>Status:</strong> Pending Accounts Verification</div>
              </div>
              <p style="margin-top:20px;font-size:12px;color:#64748b;">Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited)<br/>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, UP-201301</p>
            </div>
          </div>
        `;

        await transport.sendMail({
          from: getMailSender(),
          to: email,
          bcc: isStrictSingleEmail(adminCopy) && adminCopy.toLowerCase() !== email ? adminCopy : undefined,
          replyTo: adminCopy,
          subject: `Payment Confirmation Advice (${paymentId}) — Fairmont Club International`,
          html,
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn("Pay now confirmation email failed:", mailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      paymentId,
      emailSent,
    });
  } catch (err) {
    console.error("POST /api/pay-now error:", err);
    return NextResponse.json(
      { error: "Unable to process payment submission right now." },
      { status: 500 }
    );
  }
}
