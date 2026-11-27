import ForgotPassword from "@/components/Auth/ForgotPassword";
import React, { Suspense } from "react";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Forgot Password | The Handmade Vendor",
  description: "Recover access to your Atelier patron account",
};

export default async function ForgotPasswordPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (user) {
    redirect("/my-account");
  }

  return (
    <main>
      <Suspense fallback={<div className="min-h-screen bg-[#FFFAF5]" />}>
        <ForgotPassword />
      </Suspense>
    </main>
  );
}
