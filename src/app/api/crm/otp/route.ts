import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/validation";
import {
  createSmtpTransport,
  extractFirestoreString,
  extractFirestoreTimestampMs,
  firestoreDeleteDoc,
  firestoreGetDoc,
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

const OTP_EXPIRY_MS = 5 * 60 * 1000;
const MAX_ATTEMPTS = 5;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`crm-otp:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { status: "error", message: "Too many OTP requests. Wait a minute." },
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

  const action = sanitizeText(body.action, 20);
  const email = sanitizeText(body.email, 200).toLowerCase();

  if (!isStrictSingleEmail(email)) {
    return NextResponse.json(
      { status: "error", message: "Please enter a valid email address." },
      { status: 400 }
    );
  }

  const sa = getServiceAccount();
  if (!sa) {
    return NextResponse.json(
      { status: "error", message: "Server Service Account is not configured." },
      { status: 503 }
    );
  }

  try {
    const token = await getGoogleAccessToken(sa);
    const otpPath = `otp_tokens/${encodeURIComponent(email)}`;

    if (action === "send") {
      const userDoc = await firestoreGetDoc(
        sa.project_id,
        token,
        `users/${encodeURIComponent(email)}`
      );
      if (!userDoc) {
        return NextResponse.json(
          { status: "error", message: "No member account found for this email." },
          { status: 404 }
        );
      }

      const existingOtp = await firestoreGetDoc(sa.project_id, token, otpPath);
      if (existingOtp) {
        const createdMs = extractFirestoreTimestampMs(existingOtp, "createdAt");
        if (createdMs && Date.now() - createdMs < 60_000) {
          return NextResponse.json(
            {
              status: "error",
              message: "OTP already sent. Please wait 60 seconds.",
            },
            { status: 429 }
          );
        }
      }

      const code = String(crypto.randomInt(100000, 1000000));
      const expiresIso = new Date(Date.now() + OTP_EXPIRY_MS).toISOString();

      await firestoreSetDoc(sa.project_id, token, otpPath, {
        code,
        email,
        verified: false,
        attempts: 0,
        createdAt: "SERVER_TIMESTAMP",
        expiresAt: { timestamp: expiresIso },
      });

      if (isSmtpConfigured()) {
        const transporter = createSmtpTransport();
        await transporter.sendMail({
          from: getMailSender(),
          replyTo: getMailReplyTo(),
          to: email,
          subject: "Fairmont Club International — Your Verification OTP",
          html: `<div style="font-family:Inter,Arial,sans-serif;max-width:520px;margin:0 auto;padding:28px;background:#ffffff;border:1px solid #e5e2dc;"><h2 style="margin:0 0 12px;color:#0f0f0f;letter-spacing:0.06em;text-transform:uppercase;">Fairmont Club International</h2><p style="color:#555;font-size:14px;">Use this verification code within 5 minutes:</p><div style="margin:20px 0;padding:16px;background:#0f0f0f;color:#d4bc9c;font-size:26px;font-weight:700;letter-spacing:0.3em;text-align:center;">${code}</div></div>`,
        });
      }

      return NextResponse.json(
        { status: "success", expiresIn: 5 },
        { status: 200 }
      );
    }

    if (action === "verify") {
      const inputCode = sanitizeText(body.code, 12);
      const otpDoc = await firestoreGetDoc(sa.project_id, token, otpPath);
      if (!otpDoc) {
        return NextResponse.json(
          { status: "error", message: "No OTP found. Request a new code." },
          { status: 404 }
        );
      }

      const verified = Boolean(otpDoc.fields?.verified?.booleanValue);
      if (verified) {
        return NextResponse.json(
          { status: "error", message: "OTP already used. Request a new code." },
          { status: 400 }
        );
      }

      const attempts = Number(otpDoc.fields?.attempts?.integerValue || 0);
      if (attempts >= MAX_ATTEMPTS) {
        await firestoreDeleteDoc(sa.project_id, token, otpPath);
        return NextResponse.json(
          { status: "error", message: "Too many failed attempts. Request a new OTP." },
          { status: 429 }
        );
      }

      const expiresMs = extractFirestoreTimestampMs(otpDoc, "expiresAt");
      if (!expiresMs || Date.now() > expiresMs) {
        await firestoreDeleteDoc(sa.project_id, token, otpPath);
        return NextResponse.json(
          { status: "error", message: "OTP has expired. Request a new code." },
          { status: 410 }
        );
      }

      const storedCode = extractFirestoreString(otpDoc, "code");
      if (storedCode !== inputCode) {
        await firestoreSetDoc(sa.project_id, token, otpPath, {
          attempts: attempts + 1,
        });
        return NextResponse.json(
          {
            status: "error",
            message: `Incorrect OTP. ${MAX_ATTEMPTS - attempts - 1} attempts remaining.`,
          },
          { status: 400 }
        );
      }

      await firestoreSetDoc(sa.project_id, token, otpPath, { verified: true });
      return NextResponse.json({ status: "success" }, { status: 200 });
    }

    if (action === "reset") {
      const newPassword =
        typeof body.newPassword === "string" ? body.newPassword : "";
      if (newPassword.length < 6) {
        return NextResponse.json(
          { status: "error", message: "Password must be at least 6 characters." },
          { status: 400 }
        );
      }

      const otpDoc = await firestoreGetDoc(sa.project_id, token, otpPath);
      if (!otpDoc || !otpDoc.fields?.verified?.booleanValue) {
        return NextResponse.json(
          { status: "error", message: "Please verify your OTP first." },
          { status: 403 }
        );
      }

      const lookupRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
          sa.project_id
        )}/accounts:lookup`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ email: [email] }),
        }
      );
      const lookupData = (await lookupRes.json()) as {
        users?: Array<{ localId?: string }>;
      };
      const uid = lookupData.users?.[0]?.localId;
      if (!uid) {
        return NextResponse.json(
          { status: "error", message: "Member auth account not found." },
          { status: 404 }
        );
      }

      const updateRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
          sa.project_id
        )}/accounts:update`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ localId: uid, password: newPassword }),
        }
      );
      if (!updateRes.ok) {
        return NextResponse.json(
          { status: "error", message: "Failed to reset password." },
          { status: 500 }
        );
      }

      await firestoreDeleteDoc(sa.project_id, token, otpPath);
      return NextResponse.json({ status: "success" }, { status: 200 });
    }

    return NextResponse.json(
      { status: "error", message: "Unsupported OTP action." },
      { status: 400 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "OTP service error.";
    return NextResponse.json({ status: "error", message }, { status: 500 });
  }
}
