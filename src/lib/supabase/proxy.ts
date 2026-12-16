import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const PUBLIC_PATHS = [
  "/",
  "/login",
  "/api/health/supabase",
  "/api/auth/login",
  "/api/auth/logout",
  "/api/auth/me",
  "/api/settings",
];

// Sesuai Use Case Diagram: Laporan Penjualan hanya untuk Admin/Pemilik.
const ADMIN_ONLY_PREFIXES = [
  "/laporan",
  "/api/reports",
  "/pengguna",
  "/api/users",
  "/pengaturan",
  "/aktivitas",
  "/api/audit-logs",
  "/admin",
];

function isPublicPath(pathname: string) {
  return PUBLIC_PATHS.some(
    (p) => pathname === p || (p !== "/" && pathname.startsWith(`${p}/`))
  );
}

function isAdminOnlyPath(pathname: string) {
  return ADMIN_ONLY_PREFIXES.some(
    (p) => pathname === p || pathname.startsWith(`${p}/`)
  );
}

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet, headers) {
          cookiesToSet.forEach(({ name, value }) =>
            request.cookies.set(name, value)
          );
          supabaseResponse = NextResponse.next({
            request,
          });
          cookiesToSet.forEach(({ name, value, options }) =>
            supabaseResponse.cookies.set(name, value, options)
          );
          Object.entries(headers).forEach(([key, value]) =>
            supabaseResponse.headers.set(key, value)
          );
        },
      },
    }
  );

  // Validate JWT signature & refresh cookies via getClaims()
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims;
  const { pathname } = request.nextUrl;

  if (!claims && !isPublicPath(pathname)) {
    if (pathname.startsWith("/api/")) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    return NextResponse.redirect(url);
  }

  if (claims) {
    const appMeta = claims.app_metadata as { role?: string } | undefined;
    const role = appMeta?.role ?? "Kasir";

    if (pathname === "/" || pathname === "/login") {
      const url = request.nextUrl.clone();
      url.pathname = "/dashboard";
      const redirectResponse = NextResponse.redirect(url);
      supabaseResponse.cookies
        .getAll()
        .forEach((c) => redirectResponse.cookies.set(c));
      return redirectResponse;
    }

    if (role !== "Admin" && isAdminOnlyPath(pathname)) {
      if (pathname.startsWith("/api/")) {
        return NextResponse.json(
          { error: "Akses ditolak. Khusus Admin/Pemilik." },
          { status: 403 }
        );
      }
      const url = request.nextUrl.clone();
      url.pathname = "/transaksi";
      const redirectResponse = NextResponse.redirect(url);
      supabaseResponse.cookies
        .getAll()
        .forEach((c) => redirectResponse.cookies.set(c));
      return redirectResponse;
    }
  }

  return supabaseResponse;
}
