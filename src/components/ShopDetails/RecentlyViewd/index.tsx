"use client";
import React, { useState, useEffect } from "react";
import ProductItem from "@/components/Common/ProductItem";
import Link from "next/link";
import { Product } from "@/types/product";

interface RecentlyViewdItemsProps {
  currentProductId?: number;
}

const RecentlyViewdItems: React.FC<RecentlyViewdItemsProps> = ({ currentProductId }) => {
  const [recommendedItems, setRecommendedItems] = useState<Product[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    setIsLoading(true);
    fetch("/api/products")
      .then((res) => res.json())
      .then((data) => {
        if (data.products && Array.isArray(data.products)) {
          const filtered = data.products.filter(
            (item: Product) => Number(item.id) !== Number(currentProductId)
          );
          setRecommendedItems(filtered.slice(0, 4));
        }
      })
      .catch((err) => console.error("Database fetch error for related creations:", err))
      .finally(() => setIsLoading(false));
  }, [currentProductId]);

  return (
    <section className="py-16 sm:py-24 bg-[#FFFAF5] border-t border-[#E3C9A8]/40">
      <div className="max-w-[1240px] w-full mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10 pb-6 border-b border-[#E3C9A8]/30">
          <div>
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.25em] text-[#C4896A] mb-2 block">
              Curated Atelier Selection
            </span>
            <h2
              className="text-2xl sm:text-3xl lg:text-4xl font-normal text-[#2A1E17] tracking-tight"
              style={{ fontFamily: "'Cinzel', serif" }}
            >
              You May Also Cherish
            </h2>
            <p className="text-xs sm:text-sm text-[#7D6E63] mt-1.5 font-light">
              Artisanal creations crafted to harmonize with your selected piece.
            </p>
          </div>

          <Link
            href="/shop"
            className="inline-flex items-center gap-2 self-start sm:self-auto text-xs font-semibold uppercase tracking-[0.15em] text-[#3D2B1F] hover:text-[#C4896A] transition-colors group cursor-pointer"
          >
            <span>View All Creations</span>
            <svg
              className="w-3.5 h-3.5 transform group-hover:translate-x-1 transition-transform duration-200"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M5 12h14M12 5l7 7-7 7" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </Link>
        </div>

        {/* Product Grid */}
        {isLoading ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {Array.from({ length: 4 }).map((_, idx) => (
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
        ) : recommendedItems.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6 lg:gap-8">
            {recommendedItems.map((item, key) => (
              <ProductItem item={item} key={item.id || key} badge={item.badge} />
            ))}
          </div>
        ) : null}
      </div>
    </section>
  );
};

export default RecentlyViewdItems;
