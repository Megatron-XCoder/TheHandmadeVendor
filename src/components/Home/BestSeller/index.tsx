"use client";
import React, { useState, useEffect } from "react";
import ProductItem from "@/components/Common/ProductItem";
import Link from "next/link";
import { Product } from "@/types/product";

interface BestSellerProps {
  initialProducts?: Product[];
}

const BestSeller = ({ initialProducts = [] }: BestSellerProps) => {
  const [bestSellers, setBestSellers] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState<boolean>(initialProducts.length === 0);

  useEffect(() => {
    if (initialProducts.length === 0) {
      setIsLoading(true);
      fetch("/api/products")
        .then((res) => res.json())
        .then((data) => {
          if (data.products && Array.isArray(data.products)) {
            // Sort by rating or reviews descending, or take first 8 from database
            const sorted = [...data.products].sort(
              (a, b) => (Number(b.rating) || 5) - (Number(a.rating) || 5)
            );
            setBestSellers(sorted.slice(0, 8));
          }
        })
        .catch((err) => console.error("Database fetch error for Best Sellers:", err))
        .finally(() => setIsLoading(false));
    }
  }, [initialProducts]);

  return (
    <section className="overflow-hidden py-16 lg:py-20" style={{ background: "#FFFAF5" }}>
      <div className="max-w-[1170px] w-full mx-auto px-4 sm:px-8 xl:px-0">
        {/* Section title */}
        <div className="mb-10 flex flex-row items-center justify-between gap-4">
          <div>
            <span
              className="flex items-center gap-2.5 font-medium mb-1.5 text-sm"
              style={{ color: "#C4896A" }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 2L15.09 8.26L22 9.27L17 14.14L18.18 21.02L12 17.77L5.82 21.02L7 14.14L2 9.27L8.91 8.26L12 2Z" stroke="#C4896A" strokeWidth="1.5" strokeLinejoin="round" />
              </svg>
              Customer Favorites
            </span>
            <h2
              className="font-semibold text-xl xl:text-2xl"
              style={{ color: "#3D2B1F", fontFamily: "'Cinzel', serif" }}
            >
              Best Sellers
            </h2>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-1.5 font-medium text-sm py-2.5 px-7 rounded-full transition-all duration-300 shadow-sm"
            style={{ color: "#C4896A", border: "1px solid #E3C9A8", background: "#fff" }}
            onMouseEnter={(e: any) => {
              e.currentTarget.style.background = "#C4896A";
              e.currentTarget.style.color = "#fff";
              e.currentTarget.style.borderColor = "#C4896A";
            }}
            onMouseLeave={(e: any) => {
              e.currentTarget.style.background = "#fff";
              e.currentTarget.style.color = "#C4896A";
              e.currentTarget.style.borderColor = "#E3C9A8";
            }}
          >
            View All
          </Link>
        </div>

        {/* Best Sellers Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {Array.from({ length: 8 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-[#E3C9A8]/50 p-4 space-y-3 animate-pulse"
              >
                <div className="w-full aspect-square bg-[#FEF5EC] rounded-xl" />
                <div className="h-4 bg-[#E3C9A8]/40 rounded w-3/4" />
                <div className="h-3 bg-[#E3C9A8]/20 rounded w-1/2" />
              </div>
            ))}
          </div>
        ) : bestSellers.length > 0 ? (
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {bestSellers.map((item, key) => (
              <ProductItem item={item} key={item.id || key} badge={item.badge || "Best Seller"} />
            ))}
          </div>
        ) : (
          <div className="text-center py-12 text-[#7A6B5D] text-sm">
            Curating best sellers from the artisanal atelier database...
          </div>
        )}
      </div>
    </section>
  );
};

export default BestSeller;
