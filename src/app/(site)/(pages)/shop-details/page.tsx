import React, { Suspense } from "react";
import ShopDetails from "@/components/ShopDetails";
import { redirect } from "next/navigation";
import { fetchAllProducts } from "@/utils/productManager";
import { slugify } from "@/utils/slugify";
import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Atelier Heirlooms & Bespoke Details | The Handmade Vendor",
  description:
    "Explore individual craftsmanship, rare materials, master artisan techniques, and collector reviews for bespoke heirlooms from The Handmade Vendor.",
};

interface ShopDetailsPageProps {
  searchParams?:
    | Promise<{ [key: string]: string | string[] | undefined }>
    | { [key: string]: string | string[] | undefined };
}

export default async function ShopDetailsPage({ searchParams }: ShopDetailsPageProps) {
  const resolvedParams = searchParams ? await Promise.resolve(searchParams) : {};
  const id = resolvedParams?.id;
  const slug = resolvedParams?.slug;

  // SEO Redirection: If slug is passed in query, redirect to clean path /shop-details/[slug]
  if (slug && typeof slug === "string") {
    redirect(`/shop-details/${slug}`);
  }

  // SEO Redirection: If legacy id is passed in query (?id=3), redirect to clean slug /shop-details/slug
  if (id) {
    const products = await fetchAllProducts();
    const match = products.find((p) => p.id === Number(id));
    if (match) {
      redirect(`/shop-details/${match.slug || slugify(match.title)}`);
    }
  }

  return (
    <main>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#FFFAF5]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-2 border-[#C4896A] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs uppercase tracking-widest text-[#7A6B5D] font-medium">
                Unveiling Atelier Creation...
              </p>
            </div>
          </div>
        }
      >
        <ShopDetails />
      </Suspense>
    </main>
  );
}
