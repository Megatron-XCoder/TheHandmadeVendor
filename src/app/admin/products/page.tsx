import React from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import {
  ADMIN_ENTRY_COOKIE,
  ADMIN_SESSION_COOKIE,
  verifyAdminSession,
  verifyEntryToken,
} from "@/utils/adminAuth";
import AdminDashboard from "@/components/Admin/Dashboard";

export const metadata = {
  title: "Products Catalogue | Atelier Console | The Handmade Vendor",
  description: "Curated products and creations management",
};

export default async function AdminProductsPage() {
  const cookieStore = await cookies();

  // 1. Verify admin session
  const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
  const { valid: isSessionValid, username } = await verifyAdminSession(sessionCookie);

  if (!isSessionValid) {
    const entryCookie = cookieStore.get(ADMIN_ENTRY_COOKIE)?.value;
    const isEntryValid = await verifyEntryToken(entryCookie);

    if (isEntryValid) {
      redirect("/admin/login");
    } else {
      redirect("/");
    }
  }

  return <AdminDashboard adminEmail={username || "admin@vendor.com"} />;
}
