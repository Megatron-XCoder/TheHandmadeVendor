import Signin from "@/components/Auth/Signin";
import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign In | The Handmade Vendor",
  description: "Sign in to your patron account",
};

interface SigninPageProps {
  searchParams?:
    | Promise<{ [key: string]: string | string[] | undefined }>
    | { [key: string]: string | string[] | undefined };
}

export default async function SigninPage({ searchParams }: SigninPageProps) {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const resolvedParams = searchParams ? await Promise.resolve(searchParams) : {};
  const rawRedirect = resolvedParams?.redirect;
  const redirectTarget =
    typeof rawRedirect === "string" &&
    rawRedirect.startsWith("/") &&
    !rawRedirect.startsWith("//")
      ? rawRedirect
      : "/my-account";

  if (user) {
    redirect(redirectTarget);
  }

  return (
    <main>
      <Suspense fallback={<div className="min-h-screen bg-[#FFFAF5]" />}>
        <Signin />
      </Suspense>
    </main>
  );
}
