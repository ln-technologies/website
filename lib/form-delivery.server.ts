import "server-only";
import { NextResponse } from "next/server";

// Web3Forms expects a browser POST. Its access key is a public form ID.
// Only return this specific ID and the validated fields, never server credentials.
export function prepareEmail(fields: Record<string, string>) {
  const key = process.env.WEB3FORMS_ACCESS_KEY?.trim();
  if (!key || !/^[a-f\d]{8}-(?:[a-f\d]{4}-){3}[a-f\d]{12}$/i.test(key)) {
    return NextResponse.json({ error: "Email delivery is unavailable." }, { status: 503 });
  }
  return NextResponse.json(
    { web3forms: { access_key: key, ...fields } },
    { headers: { "Cache-Control": "no-store" } },
  );
}
