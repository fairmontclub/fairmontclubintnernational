import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/validation";
import {
  authorizeAdminAction,
  firestorePatchFields,
  getGoogleAccessToken,
  getServiceAccount,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`crm-update-pwd:${ip}`, 20, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { status: "error", message: "Rate limit exceeded." },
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

  const email = sanitizeText(body.email, 200).toLowerCase();
  const newPassword =
    typeof body.password === "string" ? body.password : "";
  const uidInput = sanitizeText(body.uid, 128);
  const secret = sanitizeText(
    body.secret || req.headers.get("x-crm-secret"),
    200
  );
  const adminEmployeeId = sanitizeText(body.adminEmployeeId, 60);
  const adminSessionId = sanitizeText(body.adminSessionId, 120);

  if (!EMAIL_RE.test(email) || newPassword.length < 6) {
    return NextResponse.json(
      {
        status: "error",
        message: "Valid email and password (min 6 characters) required.",
      },
      { status: 400 }
    );
  }

  const sa = getServiceAccount();
  if (!sa) {
    return NextResponse.json(
      {
        status: "error",
        message:
          "Firebase Service Account is not configured (set FIREBASE_SERVICE_ACCOUNT_JSON).",
      },
      { status: 503 }
    );
  }

  try {
    const token = await getGoogleAccessToken(sa);
    const authorized = await authorizeAdminAction({
      secret,
      adminEmployeeId,
      adminSessionId,
      sa,
      token,
    });

    if (!authorized) {
      return NextResponse.json(
        { status: "error", message: "Unauthorized admin action." },
        { status: 403 }
      );
    }

    let uid = uidInput;
    if (!uid) {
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
      if (lookupRes.ok) {
        const lookupData = (await lookupRes.json()) as {
          users?: Array<{ localId?: string }>;
        };
        uid = lookupData.users?.[0]?.localId || "";
      }
    }

    if (!uid) {
      return NextResponse.json(
        {
          status: "error",
          message:
            "User not found in Firebase Auth. The member must complete sign-in registration first.",
        },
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
        body: JSON.stringify({
          localId: uid,
          password: newPassword,
        }),
      }
    );

    if (!updateRes.ok) {
      const errData = (await updateRes.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      return NextResponse.json(
        {
          status: "error",
          message: `Auth update failed: ${
            errData.error?.message || "Unknown error"
          }`,
        },
        { status: 500 }
      );
    }

    await firestorePatchFields(
      sa.project_id,
      token,
      `users/${encodeURIComponent(email)}`,
      { password: newPassword }
    );

    return NextResponse.json(
      {
        status: "success",
        message: "Password updated successfully in Firebase Auth & Firestore.",
        uid,
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to update password.";
    return NextResponse.json(
      { status: "error", message },
      { status: 500 }
    );
  }
}
