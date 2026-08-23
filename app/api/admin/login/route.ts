import { z } from "zod";
import {
  ADMIN_COOKIE,
  checkPassword,
  createAdminToken,
} from "@/lib/admin-auth";
import { checkLoginLimit } from "@/lib/rate-limit";
import { getClientIp, hashIp } from "@/lib/session";

export const runtime = "nodejs";

const bodySchema = z.object({ password: z.string().min(1).max(200) });

export async function POST(req: Request) {
  const ipHash = hashIp(getClientIp(req));
  const allowed = await checkLoginLimit(ipHash);
  if (!allowed) {
    return Response.json({ error: "too_many_attempts" }, { status: 429 });
  }

  let parsed: z.infer<typeof bodySchema>;
  try {
    parsed = bodySchema.parse(await req.json());
  } catch {
    return Response.json({ error: "invalid_request" }, { status: 400 });
  }

  if (!process.env.ADMIN_PASSWORD || !process.env.ADMIN_SECRET) {
    return Response.json({ error: "not_configured" }, { status: 503 });
  }
  if (!checkPassword(parsed.password)) {
    return Response.json({ error: "wrong_password" }, { status: 401 });
  }

  const { token, maxAge } = await createAdminToken();
  const res = Response.json({ ok: true });
  res.headers.set(
    "Set-Cookie",
    `${ADMIN_COOKIE}=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}${
      process.env.NODE_ENV === "production" ? "; Secure" : ""
    }`
  );
  return res;
}

export async function DELETE() {
  const res = Response.json({ ok: true });
  res.headers.set(
    "Set-Cookie",
    `${ADMIN_COOKIE}=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0`
  );
  return res;
}
