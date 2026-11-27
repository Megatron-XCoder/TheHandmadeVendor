import Signup from "@/components/Auth/Signup";
import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Up | The Handmade Vendor",
  description: "Create your Atelier patron account",
};

interface SignupPageProps {
  searchParams?:
    | Promise<{ [key: string]: string | string[] | undefined }>
    | { [key: string]: string | string[] | undefined };
}

export default async function SignupPage({ searchParams }: SignupPageProps) {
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
        <Signup />
      </Suspense>
    </main>
  );
}
