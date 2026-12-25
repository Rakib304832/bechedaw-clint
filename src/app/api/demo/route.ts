import { NextResponse } from "next/server";
import { API_BASE } from "@/lib/api";
import type { AuthUser } from "@/lib/auth";

/**
 * Demo sign-in handoff kept server-side so admin credentials never ship in the
 * client bundle. Buttons appear only when the backend seed password is Demo123.
 */
const DEMO_PASSWORD = "Demo123";

function demoEmailForRole(role: string): string | null {
  if (role === "buyer") return "buyer@bechedaw.demo";
  if (role === "seller") return "seller@bechedaw.demo";
  if (role === "admin") return (process.env.DEMO_ADMIN_EMAIL || "admin@bechedaw.demo").trim().toLowerCase();
  return null;
}

function seedUsesDemoPassword(): boolean {
  return (process.env.DEMO_ADMIN_PASSWORD || "").trim() === DEMO_PASSWORD;
}

export async function GET() {
  return NextResponse.json({
    available: seedUsesDemoPassword(),
    roles: seedUsesDemoPassword() ? ["buyer", "seller", "admin"] : [],
  });
}

export async function POST(request: Request) {
  if (!seedUsesDemoPassword()) {
    return NextResponse.json({ message: "Demo seed does not use the Demo123 password yet." }, { status: 409 });
  }

  let role = "";
  try {
    const body = (await request.json()) as { role?: unknown };
    role = typeof body.role === "string" ? body.role : "";
  } catch {
    return NextResponse.json({ message: "Invalid request body." }, { status: 400 });
  }

  const email = demoEmailForRole(role);
  if (!email) {
    return NextResponse.json({ message: "Unknown demo role." }, { status: 400 });
  }

  try {
    const loginRes = await fetch(`${API_BASE}/api/v1/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password: DEMO_PASSWORD }),
      cache: "no-store",
    });
    const loginBody = (await loginRes.json()) as {
      success?: boolean;
      message?: string;
      data?: { token?: string; user?: AuthUser };
    };
    const token = loginBody.data?.token;
    if (!loginRes.ok || !token) {
      return NextResponse.json(
        { message: loginBody.message || "Demo sign-in is not available." },
        { status: 401 }
      );
    }

    const meRes = await fetch(`${API_BASE}/api/v1/auth/me`, {
      headers: { Authorization: `Bearer ${token}` },
      cache: "no-store",
    });
    const meBody = (await meRes.json()) as { data?: { user?: AuthUser } };
    const user = meBody.data?.user || loginBody.data?.user;
    if (!meRes.ok || !user) {
      return NextResponse.json({ message: "Unable to verify demo session." }, { status: 502 });
    }

    return NextResponse.json({ user, token });
  } catch {
    return NextResponse.json({ message: "Bechedaw API is unavailable." }, { status: 502 });
  }
}
