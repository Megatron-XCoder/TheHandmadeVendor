import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

export async function updateSession(request: NextRequest) {
  let supabaseResponse = NextResponse.next({
    request,
  });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = NextResponse.next({
          request,
        });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  // IMPORTANT: Avoid writing any logic between createServerClient and
  // supabase.auth.getUser(). A simple mistake could compromise authentication.
  const {
    data: { user },
  } = await supabase.auth.getUser();

  // Protect /my-account route: Redirect to /signin if user is not authenticated
  if (!user && request.nextUrl.pathname.startsWith("/my-account")) {
    const url = request.nextUrl.clone();
    url.pathname = "/signin";
    url.searchParams.set("redirect", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }

  // Protect /signin & /signup routes: Redirect to /my-account (or intended redirect) if user is already authenticated
  if (
    user &&
    (request.nextUrl.pathname === "/signin" ||
      request.nextUrl.pathname.startsWith("/signin/") ||
      request.nextUrl.pathname === "/signup" ||
      request.nextUrl.pathname.startsWith("/signup/"))
  ) {
    const rawRedirect = request.nextUrl.searchParams.get("redirect");
    const redirectPath =
      rawRedirect && rawRedirect.startsWith("/") && !rawRedirect.startsWith("//")
        ? rawRedirect
        : "/my-account";
    const url = new URL(redirectPath, request.url);
    return NextResponse.redirect(url);
  }

  return supabaseResponse;
}
