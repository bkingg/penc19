import { NextResponse, type NextRequest } from "next/server";
import { defaultLanguage, isValidLanguage } from "@/lib/i18n";

/** Old addresses → new pages (the last segment keeps its language prefix). */
const MOVED: Record<string, string> = {
  events: "programme",
  donate: "soutenir",
  "general-admission": "visiter",
  services: "",
  actualites: "programme",
  pages: "",
};

export function middleware(req: NextRequest) {
  const { pathname } = req.nextUrl;
  const [first, second, ...rest] = pathname.split("/").filter(Boolean);

  // No language in the address: add the default one (French).
  if (!first || !isValidLanguage(first)) {
    const url = req.nextUrl.clone();
    url.pathname = `/${defaultLanguage}${pathname === "/" ? "" : pathname}`;
    return NextResponse.redirect(url);
  }

  // Old routes from the previous site.
  if (second && second in MOVED && !(second === "pages" && rest.length)) {
    const target = MOVED[second];
    const url = req.nextUrl.clone();
    const keepSlug = second === "events" && rest.length && !rest[0].startsWith("success");
    url.pathname = `/${first}${target ? `/${target}` : ""}${keepSlug ? `/${rest.join("/")}` : ""}`;
    if (second === "donate" && rest[0] === "success") url.pathname = `/${first}/soutenir/merci`;
    return NextResponse.redirect(url, 308);
  }

  return NextResponse.next();
}

export const config = {
  // Skip API routes, Next internals and files with an extension (images, icons…).
  matcher: ["/((?!api|_next|.*\\..*).*)"],
};
