import React, { Suspense } from "react";
import ShopDetails from "@/components/ShopDetails";
import { findProductBySlug, fetchAllProducts } from "@/utils/productManager";
import { slugify } from "@/utils/slugify";
import { Metadata } from "next";
import { notFound } from "next/navigation";

interface Props {
  params: Promise<{ slug: string }> | { slug: string };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const resolvedParams = await Promise.resolve(params);
  const product = await findProductBySlug(resolvedParams.slug);

  if (!product) {
    return {
      title: "Artisanal Creation | The Handmade Vendor",
      description: "Explore bespoke handcrafted heirlooms from generational artisans.",
    };
  }

  const previewImage =
    product.imgs?.previews?.[0] || product.imgs?.thumbnails?.[0] || "/images/products/product-1-bg-1.png";

  return {
    title: `${product.title} | The Handmade Vendor`,
    description: product.description || `Discover ${product.title} handcrafted by master artisans.`,
    openGraph: {
      title: `${product.title} | The Handmade Vendor`,
      description: product.description || `Discover ${product.title} handcrafted by master artisans.`,
      images: [{ url: previewImage }],
    },
  };
}

export default async function ShopDetailsSlugPage({ params }: Props) {
  const resolvedParams = await Promise.resolve(params);
  const product = await findProductBySlug(resolvedParams.slug);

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
        <ShopDetails initialProduct={product || undefined} slug={resolvedParams.slug} />
      </Suspense>
    </main>
  );
}
