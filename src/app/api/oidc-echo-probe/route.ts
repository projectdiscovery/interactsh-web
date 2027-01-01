import { headers } from "next/headers";

export const dynamic = "force-dynamic";

export async function GET() {
  const h = await headers();
  const out: Record<string, string> = {};
  h.forEach((v, k) => {
    out[k] = v;
  });
  return Response.json({ ok: true, headers: out });
}
