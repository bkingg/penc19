import "server-only";
import { z } from "zod";
import { NextResponse } from "next/server";
import { languages } from "@/lib/i18n";

export const zLang = z.enum(languages).default("fr");
export const zName = z.string().trim().min(2).max(120);
export const zEmail = z.string().trim().toLowerCase().email().max(200);
export const zPhone = z.string().trim().max(40).optional().default("");
export const zText = (max: number) => z.string().trim().max(max).optional().default("");
/** Hidden field real visitors never fill in. */
export const zHoneypot = z.string().max(0).optional();

export async function parse<T extends z.ZodTypeAny>(req: Request, schema: T) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return { data: null, error: NextResponse.json({ error: "invalid_json" }, { status: 400 }) };
  }
  const result = schema.safeParse(body);
  if (!result.success) {
    return {
      data: null,
      error: NextResponse.json({ error: "invalid", fields: Object.keys(result.error.flatten().fieldErrors) }, { status: 400 }),
    };
  }
  return { data: result.data as z.infer<T>, error: null };
}

export const fail = (error: string, status = 400) => NextResponse.json({ error }, { status });
