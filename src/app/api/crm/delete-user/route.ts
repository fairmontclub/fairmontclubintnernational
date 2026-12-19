import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/validation";
import {
  authorizeAdminAction,
  firestoreDeleteDoc,
  getGoogleAccessToken,
  getServiceAccount,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`crm-delete-user:${ip}`, 20, 60_000);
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

  const uidInput = sanitizeText(body.uid, 128);
  const email = sanitizeText(body.email, 200).toLowerCase();
  const secret = sanitizeText(
    body.secret || req.headers.get("x-crm-secret"),
    200
  );
  const adminEmployeeId = sanitizeText(body.adminEmployeeId, 60);
  const adminSessionId = sanitizeText(body.adminSessionId, 120);

  if (!uidInput && !email) {
    return NextResponse.json(
      { status: "error", message: "Missing uid or email." },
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
    if (!uid && email) {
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

    let authDeleted = false;
    if (uid) {
      const delAuthRes = await fetch(
        `https://identitytoolkit.googleapis.com/v1/projects/${encodeURIComponent(
          sa.project_id
        )}/accounts:delete`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({ localId: uid }),
        }
      );
      authDeleted = delAuthRes.ok;
    }

    let firestoreDeleted = false;
    if (email) {
      const fsDel = await firestoreDeleteDoc(
        sa.project_id,
        token,
        `users/${encodeURIComponent(email)}`
      );
      firestoreDeleted = fsDel.ok;
    }

    return NextResponse.json(
      {
        status: "success",
        message: "Member account deleted cleanly.",
        auth_deleted: authDeleted,
        firestore_deleted: firestoreDeleted,
        uid,
      },
      { status: 200 }
    );
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to delete user.";
    return NextResponse.json(
      { status: "error", message },
      { status: 500 }
    );
  }
}
