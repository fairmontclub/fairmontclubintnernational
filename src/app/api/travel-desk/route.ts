import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import {
  createSmtpTransport,
  firestoreSetDoc,
  getGoogleAccessToken,
  getMailReplyTo,
  getMailSender,
  getServiceAccount,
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

function generateInquiryId(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  const rand = Math.random().toString(36).substring(2, 8).toUpperCase();
  return `TD-${y}${m}${d}-${rand}`;
}

export async function POST(req: NextRequest) {
  try {
    const ip =
      req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
      req.headers.get("x-real-ip")?.trim() ||
      "unknown";

    const rl = checkRateLimit(`travel-desk:${ip}`, 10, 15 * 60_000);
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Too many inquiry requests. Please wait a few minutes and try again." },
        { status: 429 }
      );
    }

    const body = (await req.json().catch(() => null)) as {
      serviceCategory?: string;
      name?: string;
      email?: string;
      phone?: string;
      memberId?: string;
      destination?: string;
      checkIn?: string;
      checkOut?: string;
      adults?: number | string;
      children?: number | string;
      flightClass?: string;
      notes?: string;
      website?: string;
    } | null;

    if (!body) {
      return NextResponse.json({ error: "Invalid request payload." }, { status: 400 });
    }

    if (body.website && String(body.website).trim().length > 0) {
      return NextResponse.json({ error: "Invalid submission." }, { status: 400 });
    }

    const serviceCategory = String(body.serviceCategory || "Travel Desk Inquiry")
      .trim()
      .slice(0, 80);
    const name = String(body.name || "").trim().slice(0, 150);
    const email = String(body.email || "").trim().toLowerCase();
    const phone = String(body.phone || "").trim().slice(0, 30);
    const digits = phone.replace(/\D/g, "");
    const memberId = String(body.memberId || "").trim().slice(0, 50);
    const destination = String(body.destination || "").trim().slice(0, 180);
    const checkIn = String(body.checkIn || "").trim().slice(0, 30);
    const checkOut = String(body.checkOut || "").trim().slice(0, 30);
    const adults = Math.min(50, Math.max(1, Number(body.adults || 2) || 2));
    const children = Math.min(50, Math.max(0, Number(body.children || 0) || 0));
    const flightClass = String(body.flightClass || "").trim().slice(0, 50);
    const notes = String(body.notes || "").trim().slice(0, 900);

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
    if (digits.length < 10) {
      return NextResponse.json(
        { error: "Please enter a valid 10-digit mobile number." },
        { status: 400 }
      );
    }

    const sa = getServiceAccount();
    if (!sa) {
      return NextResponse.json(
        { error: "Travel Desk service is temporarily unavailable." },
        { status: 500 }
      );
    }

    const token = await getGoogleAccessToken(sa);
    const bookingId = generateInquiryId();
    const submissionDate = new Date().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });

    const isFlight = serviceCategory.toLowerCase().includes("flight");
    const combinedNotes = [
      `Service: ${serviceCategory}`,
      notes ? notes : "",
    ]
      .filter(Boolean)
      .join(" | ")
      .slice(0, 1000);

    const fields: Record<
      string,
      string | number | boolean | null | { timestamp: string }
    > = {
      email,
      name,
      phone,
      mobile: phone,
      customer_type: memberId ? "member" : "non-member",
      member_id: memberId || "Guest Inquiry",
      type: isFlight ? "flight_booking" : "self_booking",
      location: destination || serviceCategory,
      adults,
      children,
      submission_date: submissionDate,
      status: "new",
      notes: combinedNotes,
      createdAt: "SERVER_TIMESTAMP",
    };

    if (checkIn) {
      fields.start_date = checkIn;
      fields.checkin = checkIn;
    }
    if (checkOut) {
      fields.end_date = checkOut;
      fields.checkout = checkOut;
    }
    if (flightClass) {
      fields.flight_class = flightClass;
    }

    const saved = await firestoreSetDoc(
      sa.project_id,
      token,
      `bookings/${encodeURIComponent(bookingId)}`,
      fields
    );

    if (!saved) {
      return NextResponse.json(
        { error: "Unable to log your request right now. Please try again." },
        { status: 500 }
      );
    }

    let emailSent = false;
    if (isSmtpConfigured()) {
      try {
        const transport = createSmtpTransport();
        const adminCopy = getMailReplyTo();
        const html = `
          <div style="font-family:Arial,sans-serif;max-width:620px;margin:0 auto;border:1px solid #e6dfd3;border-radius:12px;overflow:hidden;background:#ffffff;">
            <div style="background:#141b2d;color:#ffffff;padding:26px 28px;text-align:center;border-bottom:2px solid #b08d57;">
              <div style="font-size:11px;letter-spacing:3px;text-transform:uppercase;color:#d6b884;">Fairmont Club International</div>
              <h2 style="margin:8px 0 0;font-size:21px;font-weight:600;">Travel Desk Inquiry Logged</h2>
            </div>
            <div style="padding:26px 28px;color:#334155;font-size:14px;line-height:1.7;">
              <p>Dear <strong>${escHtml(name)}</strong>,</p>
              <p>Thank you for reaching out to the <strong>Fairmont Club International Travel Desk</strong>. Your request has been assigned reference ID <strong>${escHtml(bookingId)}</strong>.</p>
              <div style="background:#faf8f4;border:1px solid #e6dfd3;border-radius:10px;padding:16px 18px;margin:18px 0;">
                <div><strong>Reference ID:</strong> ${escHtml(bookingId)}</div>
                <div><strong>Service Requested:</strong> ${escHtml(serviceCategory)}</div>
                ${destination ? `<div><strong>Destination / Route:</strong> ${escHtml(destination)}</div>` : ""}
                ${checkIn ? `<div><strong>Travel Dates:</strong> ${escHtml(checkIn)}${checkOut ? ` to ${escHtml(checkOut)}` : ""}</div>` : ""}
                <div><strong>Travellers:</strong> ${adults} Adult(s)${children > 0 ? `, ${children} Child(ren)` : ""}</div>
                ${memberId ? `<div><strong>Member ID:</strong> ${escHtml(memberId)}</div>` : ""}
                ${notes ? `<div><strong>Notes:</strong> ${escHtml(notes)}</div>` : ""}
              </div>
              <p>Our travel advisor will review availability and reply shortly via <strong>${escHtml(phone)}</strong> or <strong>${escHtml(adminCopy)}</strong>.</p>
              <p style="margin-top:20px;font-size:11px;color:#64748b;">Fairmont Club International (A Unit of Accor Club and Fivestar Alliance Private Limited)<br/>LG01, Lower Ground Floor, Triangles Business Park, Plot No. D-233, Sector-63, Noida, UP-201301</p>
            </div>
          </div>
        `;

        await transport.sendMail({
          from: getMailSender(),
          replyTo: adminCopy,
          to: email,
          bcc:
            isStrictSingleEmail(adminCopy) &&
            adminCopy.toLowerCase() !== email.toLowerCase()
              ? adminCopy
              : undefined,
          subject: `Travel Desk Request (${bookingId}) — Fairmont Club International`,
          html,
        });
        emailSent = true;
      } catch (mailErr) {
        console.warn("Travel Desk confirmation email failed:", mailErr);
      }
    }

    return NextResponse.json({
      ok: true,
      referenceId: bookingId,
      emailSent,
    });
  } catch (err) {
    console.error("POST /api/travel-desk error:", err);
    return NextResponse.json(
      { error: "Unable to process your Travel Desk inquiry right now." },
      { status: 500 }
    );
  }
}
