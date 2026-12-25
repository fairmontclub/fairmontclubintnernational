import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/validation";
import {
  createSmtpTransport,
  getMailReplyTo,
  getMailSender,
  isSmtpConfigured,
  isStrictSingleEmail,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`crm-mail:${ip}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      {
        status: "error",
        message: "Too many mail requests. Please wait a moment and try again.",
      },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await req.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json(
      { status: "error", message: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const to = sanitizeText(body.to, 200).toLowerCase();
  const subject = sanitizeText(body.subject, 300);
  const html = typeof body.html === "string" ? body.html : "";
  const pdfBase64 =
    typeof body.pdf_base64 === "string" ? body.pdf_base64.trim() : "";
  const pdfFilenameRaw = sanitizeText(
    body.pdf_filename || "Fairmont_Club_Voucher.pdf",
    160
  );
  const pdfFilename =
    pdfFilenameRaw.replace(/[^a-zA-Z0-9._-]/g, "_") ||
    "Fairmont_Club_Voucher.pdf";
  const imageBase64 =
    typeof body.image_base64 === "string" ? body.image_base64.trim() : "";

  if (!isStrictSingleEmail(to)) {
    return NextResponse.json(
      { status: "error", message: "A valid recipient email address is required." },
      { status: 400 }
    );
  }
  if (!subject) {
    return NextResponse.json(
      { status: "error", message: "Email subject is required." },
      { status: 400 }
    );
  }
  if (!html) {
    return NextResponse.json(
      { status: "error", message: "Email HTML content is required." },
      { status: 400 }
    );
  }

  if (!isSmtpConfigured()) {
    return NextResponse.json(
      {
        status: "error",
        message:
          "SMTP mail server is not configured yet (set SMTP_HOST, SMTP_USER, SMTP_PASS in environment variables).",
      },
      { status: 503 }
    );
  }

  const attachments: Array<{
    filename: string;
    content: Buffer;
    contentType: string;
  }> = [];

  if (pdfBase64) {
    const cleanPdf = pdfBase64.replace(/^data:application\/pdf[^,]*,/i, "");
    const pdfBuffer = Buffer.from(cleanPdf, "base64");
    if (pdfBuffer.length > 0) {
      attachments.push({
        filename: pdfFilename,
        content: pdfBuffer,
        contentType: "application/pdf",
      });
    }
  } else if (imageBase64) {
    const cleanImg = imageBase64.replace(/^data:image\/\w+;base64,/i, "");
    const imgBuffer = Buffer.from(cleanImg, "base64");
    if (imgBuffer.length > 0) {
      attachments.push({
        filename: "Fairmont_Club_Voucher.png",
        content: imgBuffer,
        contentType: "image/png",
      });
    }
  }

  try {
    const transporter = createSmtpTransport();
    await transporter.sendMail({
      from: getMailSender(),
      replyTo: getMailReplyTo(),
      to,
      subject,
      html,
      attachments,
    });

    return NextResponse.json(
      { status: "success", message: "Email sent successfully" },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to send email via SMTP.";
    return NextResponse.json(
      { status: "error", message },
      { status: 500 }
    );
  }
}
