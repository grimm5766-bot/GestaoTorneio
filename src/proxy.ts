import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

const protectedPrefixes = ["/admin", "/quadra/1", "/quadra/2"];

const fallbackUrl = "https://example.supabase.co";
const fallbackKey = "public-anon-key-placeholder";

function isProtectedPath(pathname: string) {
  return protectedPrefixes.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
}

function routeForRole(role?: string | null) {
  if (role === "court_1") return "/quadra/1";
  if (role === "court_2") return "/quadra/2";
  return "/admin";
}

export async function proxy(request: NextRequest) {
  let response = NextResponse.next({ request });

  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL || fallbackUrl,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || fallbackKey,
    {
      cookies: {
        getAll() {
          return request.cookies.getAll();
        },
        setAll(cookiesToSet) {
          cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
          response = NextResponse.next({ request });
          cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { pathname } = request.nextUrl;
  const protectedPath = isProtectedPath(pathname);

  if (!user && protectedPath) {
    const url = request.nextUrl.clone();
    url.pathname = "/login";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (!user) return response;

  const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).single();
  const role = profile?.role;

  if (pathname === "/login") {
    const url = request.nextUrl.clone();
    url.pathname = routeForRole(role);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/admin") && role !== "admin") {
    const url = request.nextUrl.clone();
    url.pathname = routeForRole(role);
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/quadra/1") && role === "court_2") {
    const url = request.nextUrl.clone();
    url.pathname = "/quadra/2";
    return NextResponse.redirect(url);
  }

  if (pathname.startsWith("/quadra/2") && role === "court_1") {
    const url = request.nextUrl.clone();
    url.pathname = "/quadra/1";
    return NextResponse.redirect(url);
  }

  return response;
}

export const config = {
  matcher: ["/login", "/admin/:path*", "/quadra/:path*"],
};

