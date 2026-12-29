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

function generateBookingDocId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `RED-${y}${m}${d}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json().catch(() => null)) as {
      customerType?: string;
      name?: string;
      phone?: string;
      email?: string;
      memberId?: string;
      voucherNo?: string;
      destination?: string;
      voucherPhoto?: string;
      notes?: string;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    const customerType =
      String(body.customerType || "").toLowerCase() === "member"
        ? "member"
        : "non-member";
    const name = String(body.name || "").trim().slice(0, 150);
    const phone = String(body.phone || "").trim().slice(0, 30);
    const digits = phone.replace(/\D/g, "");
    const email = String(body.email || "").trim().toLowerCase();
    const memberId =
      customerType === "member"
        ? String(body.memberId || "").trim().slice(0, 50)
        : "Non-Member";
    const voucherNo = String(body.voucherNo || "")
      .trim()
      .toUpperCase()
      .slice(0, 80);
    const destination = String(body.destination || "").trim().slice(0, 180);
    const notes = String(body.notes || "").trim().slice(0, 800);
    const voucherPhoto = String(body.voucherPhoto || "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }
    if (!isStrictSingleEmail(email)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (customerType === "member" && !memberId) {
      return NextResponse.json(
        { error: "Membership ID is required for Member redemptions." },
        { status: 400 }
      );
    }
    if (!voucherPhoto && !voucherNo) {
      return NextResponse.json(
        {
          error:
            "Please upload your Voucher PDF/Image or enter your Voucher Code.",
        },
        { status: 400 }
      );
    }
    if (voucherPhoto && voucherPhoto.length > 495000) {
      return NextResponse.json(
        {
          error:
            "Uploaded voucher file is too large. Please keep it under 350 KB (compressed JPG/PDF).",
        },
        { status: 400 }
      );
    }

    const sa = getServiceAccount();
    if (!sa) {
      return NextResponse.json(
        { error: "Server configuration unavailable." },
        { status: 500 }
      );
    }

    const token = await getGoogleAccessToken(sa);
    const docId = generateBookingDocId();
    const submissionDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const fields: Record<
      string,
      string | number | boolean | null | { timestamp: string }
    > = {
      email,
      name,
      phone,
      mobile: phone,
      customer_type: customerType,
      member_id: memberId,
      type: "voucher_redemption",
      location: destination || "Voucher Redemption Request",
      submission_date: submissionDate,
      status: "pending_redemption",
      createdAt: "SERVER_TIMESTAMP",
    };

    if (voucherNo) {
      fields.voucher_no = voucherNo;
    }
    if (voucherPhoto) {
      fields.voucher_photo = voucherPhoto;
    }
    if (notes) {
      fields.notes = notes;
    }

    const saved = await firestoreSetDoc(
      sa.project_id,
      token,
      `bookings/${encodeURIComponent(docId)}`,
      fields
    );

    if (!saved) {
      return NextResponse.json(
        { error: "Could not save your redemption request. Please try again." },
        { status: 500 }
      );
    }

    let emailSent = false;
    if (isSmtpConfigured()) {
      try {
        const transport = createSmtpTransport();
        const adminCopy = getMailReplyTo();
        const customerHtml = `
          <div style="font-family:Arial,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e2e8f0;border-radius:12px;overflow:hidden;background:#ffffff;">
            <div style="background:#141b2d;color:#faf8f4;padding:28px 32px;text-align:center;">
              <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#d6b884;">Fairmont Club International</div>
              <h2 style="margin:8px 0 0;font-weight:600;font-size:22px;">Voucher Redemption Request Received</h2>
            </div>
            <div style="padding:28px 32px;color:#334155;font-size:14px;line-height:1.7;">
              <p>Dear <strong>${escHtml(name)}</strong>,</p>
              <p>Thank you for submitting your voucher redemption request with <strong>Fairmont Club International</strong>. Our concierge team has logged your request under reference <strong>${escHtml(docId)}</strong>.</p>
              <div style="background:#faf8f4;border:1px solid #e6dfd3;border-radius:10px;padding:16px 20px;margin:20px 0;">
                <div><strong>Reference ID:</strong> ${escHtml(docId)}</div>
                <div><strong>Guest Type:</strong> ${customerType === "member" ? "Member (" + escHtml(memberId) + ")" : "Non-Member"}</div>
                ${voucherNo ? `<div><strong>Voucher Code:</strong> ${escHtml(voucherNo)}</div>` : ""}
                ${destination ? `<div><strong>Preferred Destination:</strong> ${escHtml(destination)}</div>` : ""}
                <div><strong>Status:</strong> Pending Concierge Review</div>
              </div>
              <p>A specialist will review your voucher validity and contact you shortly at <strong>${escHtml(phone)}</strong> or via <strong>${escHtml(adminCopy)}</strong>.</p>
              <p style="margin-top:24px;font-size:12px;color:#64748b;">Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited)<br/>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, UP-201301</p>
            </div>
          </div>
        `;

        await transport.sendMail({
          from: getMailSender(),
          to: email,
          bcc: isStrictSingleEmail(adminCopy) && adminCopy.toLowerCase() !== email ? adminCopy : undefined,
          replyTo: adminCopy,
          subject: `Voucher Redemption Request Received (${docId}) — Fairmont Club International`,
          html: customerHtml,
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn("Voucher redemption email failed:", mailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      referenceId: docId,
      emailSent,
    });
  } catch (err) {
    console.error("POST /api/vouchers/redeem error:", err);
    return NextResponse.json(
      { error: "Unable to process redemption request right now." },
      { status: 500 }
    );
  }
}
