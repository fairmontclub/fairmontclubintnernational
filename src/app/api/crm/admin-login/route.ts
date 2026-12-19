import crypto from "crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@/lib/rate-limit";
import { sanitizeText } from "@/lib/validation";
import {
  createFirebaseCustomToken,
  extractFirestoreString,
  firestoreGetDoc,
  firestoreListCollection,
  firestorePatchFields,
  firestoreQueryEquals,
  firestoreSetDoc,
  getGoogleAccessToken,
  getServiceAccount,
} from "@/lib/crm-server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SESSION_TTL_MS = 8 * 60 * 60 * 1000;

function sha256(str: string): string {
  return crypto.createHash("sha256").update(str, "utf8").digest("hex");
}

function legacyInsecureHash(str: string): string {
  let h = 0;
  for (let i = 0; i < str.length; i++) {
    h = (Math.imul(31, h) + str.charCodeAt(i)) | 0;
  }
  return `h_${Math.abs(h).toString(36)}_${str.length}`;
}

function buildStaffSession(params: {
  employeeId: string;
  name: string;
  email: string;
  team: string;
  role: string;
  activeSessionId: string;
}) {
  return {
    employeeId: params.employeeId,
    name: params.name,
    email: params.email,
    team: params.team,
    role: params.role,
    loginTime: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS,
    activeSessionId: params.activeSessionId,
  };
}

export async function GET() {
  const sa = getServiceAccount();
  if (!sa) {
    return NextResponse.json(
      { ok: false, error: "Firebase Service Account is not configured." },
      { status: 503 }
    );
  }

  try {
    const token = await getGoogleAccessToken(sa);
    const docs = await firestoreQueryEquals(
      sa.project_id,
      token,
      "admins",
      "role",
      "superadmin"
    );
    return NextResponse.json(
      { ok: true, hasSuperAdmin: docs.length > 0 },
      { status: 200, headers: { "Cache-Control": "no-store" } }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Failed to check setup.";
    return NextResponse.json({ ok: false, error: message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "unknown";
  const rl = checkRateLimit(`crm-admin-auth:${ip}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { status: "error", message: "Too many login attempts. Please wait a minute." },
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

  const action = sanitizeText(body.action || "login", 30);
  const sa = getServiceAccount();
  if (!sa) {
    return NextResponse.json(
      {
        status: "error",
        message: "Firebase Service Account is not configured on the server.",
      },
      { status: 503 }
    );
  }

  try {
    const token = await getGoogleAccessToken(sa);

    // ── 1. First-Time Super Admin Setup (only permitted when zero superadmins exist) ──
    if (action === "setup") {
      const existingSupers = await firestoreQueryEquals(
        sa.project_id,
        token,
        "admins",
        "role",
        "superadmin"
      );
      if (existingSupers.length > 0) {
        return NextResponse.json(
          {
            status: "error",
            message: "A Super Admin already exists in the system.",
          },
          { status: 409 }
        );
      }

      const empId = sanitizeText(body.employeeId, 32).toUpperCase();
      const name = sanitizeText(body.name, 120);
      const email = sanitizeText(body.email, 200).toLowerCase();
      const password = typeof body.password === "string" ? body.password : "";
      const team = sanitizeText(body.team || "management", 60).toLowerCase();

      if (!empId || empId.length < 3 || !name || password.length < 6) {
        return NextResponse.json(
          {
            status: "error",
            message:
              "Valid Employee ID (min 3 chars), Name, and Password (min 6 chars) required.",
          },
          { status: 400 }
        );
      }

      const activeSessionId =
        crypto.randomBytes(8).toString("hex") + Date.now().toString(36);

      await firestoreSetDoc(
        sa.project_id,
        token,
        `admins/${encodeURIComponent(empId)}`,
        {
          employeeId: empId,
          name,
          email,
          passwordHash: sha256(password),
          team,
          role: "superadmin",
          status: "active",
          activeSessionId,
          createdAt: "SERVER_TIMESTAMP",
          lastLogin: null,
        }
      );

      const customToken = createFirebaseCustomToken(sa, `staff:${empId}`, {
        role: "superadmin",
        employeeId: empId,
        ...(email ? { email } : {}),
      });

      const session = buildStaffSession({
        employeeId: empId,
        name,
        email,
        team,
        role: "superadmin",
        activeSessionId,
      });

      return NextResponse.json(
        { status: "success", customToken, session },
        { status: 200 }
      );
    }

    // ── 2. Google Sign-In Verification for Registered Staff / Admins ──
    if (action === "google") {
      const idToken = sanitizeText(body.idToken, 4096);
      if (!idToken) {
        return NextResponse.json(
          { status: "error", message: "Missing Google ID token." },
          { status: 400 }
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
          body: JSON.stringify({ idToken }),
        }
      );

      if (!lookupRes.ok) {
        return NextResponse.json(
          { status: "error", message: "Could not verify Google session token." },
          { status: 401 }
        );
      }

      const lookupData = (await lookupRes.json()) as {
        users?: Array<{ email?: string; displayName?: string; localId?: string }>;
      };
      const verifiedEmail = (lookupData.users?.[0]?.email || "")
        .trim()
        .toLowerCase();

      if (!verifiedEmail) {
        return NextResponse.json(
          { status: "error", message: "Google account has no verified email." },
          { status: 400 }
        );
      }

      const adminDocs = await firestoreListCollection(sa.project_id, token, "admins", 200);
      const matched = adminDocs.find((doc) => {
        const docEmail = (doc.fields?.email?.stringValue as string | undefined) || "";
        return docEmail.trim().toLowerCase() === verifiedEmail;
      });

      if (!matched) {
        return NextResponse.json(
          {
            status: "error",
            code: "STAFF_NOT_FOUND",
            message:
              "This Google account is not registered as an Office Staff / Admin. Use Holiday Member Login for customer accounts, or ask Super Admin to add this email under Staff Management.",
          },
          { status: 403 }
        );
      }

      const empId =
        ((matched.fields?.employeeId?.stringValue as string | undefined) ||
          matched.name.split("/").pop() ||
          ""
        ).toUpperCase();
      const status =
        ((matched.fields?.status?.stringValue as string | undefined) || "active").toLowerCase();
      if (status === "inactive" || status === "suspended") {
        return NextResponse.json(
          {
            status: "error",
            message: "Your staff account has been deactivated. Contact management.",
          },
          { status: 403 }
        );
      }

      const role =
        ((matched.fields?.role?.stringValue as string | undefined) || "tme").toLowerCase();
      const team =
        (matched.fields?.team?.stringValue as string | undefined) || "management";
      const name =
        (matched.fields?.name?.stringValue as string | undefined) ||
        lookupData.users?.[0]?.displayName ||
        empId;

      const activeSessionId =
        crypto.randomBytes(8).toString("hex") + Date.now().toString(36);

      await firestorePatchFields(
        sa.project_id,
        token,
        `admins/${encodeURIComponent(empId)}`,
        {
          lastLogin: "SERVER_TIMESTAMP",
          activeSessionId,
        }
      );

      const customToken = createFirebaseCustomToken(sa, `staff:${empId}`, {
        role,
        employeeId: empId,
        email: verifiedEmail,
      });

      const session = buildStaffSession({
        employeeId: empId,
        name,
        email: verifiedEmail,
        team,
        role,
        activeSessionId,
      });

      return NextResponse.json(
        { status: "success", customToken, session },
        { status: 200 }
      );
    }

    // ── 3. Standard Employee ID + Password + Team Login ──
    const empId = sanitizeText(body.employeeId, 32).toUpperCase();
    const password = typeof body.password === "string" ? body.password : "";
    const team = sanitizeText(body.team, 60).toLowerCase();

    if (!empId || !password) {
      return NextResponse.json(
        { status: "error", message: "Employee ID and password are required." },
        { status: 400 }
      );
    }

    const adminDoc = await firestoreGetDoc(
      sa.project_id,
      token,
      `admins/${encodeURIComponent(empId)}`
    );
    if (!adminDoc) {
      return NextResponse.json(
        {
          status: "error",
          message: `Employee ID "${empId}" not found. Contact management.`,
        },
        { status: 404 }
      );
    }

    const storedTeam = extractFirestoreString(adminDoc, "team").toLowerCase();
    const role = (extractFirestoreString(adminDoc, "role") || "tme").toLowerCase();
    if (
      team &&
      storedTeam &&
      storedTeam !== team &&
      role !== "superadmin" &&
      role !== "admin"
    ) {
      return NextResponse.json(
        {
          status: "error",
          message: `Invalid team selected. Your account belongs to the "${storedTeam.toUpperCase()}" team.`,
        },
        { status: 403 }
      );
    }

    const storedHash = extractFirestoreString(adminDoc, "passwordHash");
    const isCorrect =
      storedHash === sha256(password) || storedHash === legacyInsecureHash(password);
    if (!isCorrect) {
      return NextResponse.json(
        { status: "error", message: "Incorrect password. Access denied." },
        { status: 401 }
      );
    }

    const status = extractFirestoreString(adminDoc, "status").toLowerCase();
    if (status === "inactive" || status === "suspended") {
      return NextResponse.json(
        {
          status: "error",
          message: "Your account has been deactivated. Contact management.",
        },
        { status: 403 }
      );
    }

    const email = extractFirestoreString(adminDoc, "email").toLowerCase();
    const name = extractFirestoreString(adminDoc, "name") || empId;
    const activeSessionId =
      crypto.randomBytes(8).toString("hex") + Date.now().toString(36);

    await firestorePatchFields(
      sa.project_id,
      token,
      `admins/${encodeURIComponent(empId)}`,
      {
        lastLogin: "SERVER_TIMESTAMP",
        activeSessionId,
      }
    );

    const customToken = createFirebaseCustomToken(sa, `staff:${empId}`, {
      role,
      employeeId: empId,
      ...(email ? { email } : {}),
    });

    const session = buildStaffSession({
      employeeId: empId,
      name,
      email,
      team: storedTeam || team,
      role,
      activeSessionId,
    });

    return NextResponse.json(
      { status: "success", customToken, session },
      { status: 200 }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : "Authentication error.";
    return NextResponse.json({ status: "error", message }, { status: 500 });
  }
}
