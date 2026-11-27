"use client";
import React, { useState, useEffect, useMemo, Fragment } from "react";
import Image from "next/image";
import Link from "next/link";
import { ColumnDef } from "@tanstack/react-table";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import AtelierTable from "@/components/Common/AtelierTable";
import AtelierDropdown, { DropdownItem } from "@/components/Common/AtelierDropdown";
import { Product } from "@/types/product";
import { slugify } from "@/utils/slugify";
import { showToast } from "@/utils/toast";
import AddProductModal from "./AddProductModal";
import EditProductModal from "./EditProductModal";

interface AdminProductsProps {
  initialProducts?: Product[];
}

type StatusFilter = "all" | "in-stock" | "out-of-stock" | "bespoke" | "preorder";
type SortOption = "default" | "title-asc" | "price-asc" | "price-desc";

const MOBILE_PAGE_SIZE = 8;

export default function AdminProducts({ initialProducts = [] }: AdminProductsProps) {
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [isLoading, setIsLoading] = useState(initialProducts.length === 0);

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<Product | null>(null);
  const [isDeleting, setIsDeleting] = useState(false);

  // Search, Filters & Sort
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState<StatusFilter>("all");
  const [sortBy, setSortBy] = useState<SortOption>("default");
  const [mobilePage, setMobilePage] = useState(0);

  const loadProducts = async () => {
    setIsLoading(true);
    try {
      const res = await fetch("/api/admin/products");
      const data = await res.json();
      if (data.products && Array.isArray(data.products)) {
        setProducts(data.products);
      }
    } catch (e) {
      console.warn("Failed to fetch products:", e);
      showToast.error("Could not load products.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (initialProducts.length === 0) {
      loadProducts();
    }
  }, [initialProducts.length]);

  // Reset mobile page when filters change
  useEffect(() => {
    setMobilePage(0);
  }, [searchQuery, selectedCategory, selectedStatus, sortBy]);

  // Quick stats
  const stats = useMemo(() => {
    const inStock = products.filter((p) => p.inStock).length;
    const outOfStock = products.length - inStock;
    const bespoke = products.filter((p) => p.isBespoke).length;
    return { total: products.length, inStock, outOfStock, bespoke };
  }, [products]);

  // Category dropdown items with counts
  const categoryItems: DropdownItem[] = useMemo(() => {
    const counts = new Map<string, number>();
    products.forEach((p) => {
      if (p.category) {
        counts.set(p.category, (counts.get(p.category) || 0) + 1);
      }
    });

    const list: DropdownItem[] = [
      { id: "all", label: "All Categories", badge: products.length },
    ];
    Array.from(counts.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .forEach(([cat, count]) => {
        list.push({ id: cat, label: cat, badge: count });
      });
    return list;
  }, [products]);

  const statusItems: DropdownItem[] = [
    { id: "all", label: "All Status", badge: stats.total },
    { id: "in-stock", label: "In Stock", badge: stats.inStock },
    { id: "out-of-stock", label: "Out of Stock", badge: stats.outOfStock },
    { id: "bespoke", label: "Bespoke", badge: stats.bespoke },
    { id: "preorder", label: "Pre-Order" },
  ];

  const sortItems: DropdownItem[] = [
    { id: "default", label: "Sort: Default" },
    { id: "title-asc", label: "Title: A to Z" },
    { id: "price-asc", label: "Price: Low to High" },
    { id: "price-desc", label: "Price: High to Low" },
  ];

  // Filtered & sorted products
  const filteredProducts = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    const filtered = products.filter((p) => {
      const matchesSearch =
        q === "" ||
        p.title.toLowerCase().includes(q) ||
        (p.category && p.category.toLowerCase().includes(q)) ||
        (p.material && p.material.toLowerCase().includes(q)) ||
        (p.slug && p.slug.toLowerCase().includes(q));

      const matchesCategory =
        selectedCategory === "all" || p.category === selectedCategory;

      const matchesStatus =
        selectedStatus === "all" ||
        (selectedStatus === "in-stock" && Boolean(p.inStock)) ||
        (selectedStatus === "out-of-stock" && !p.inStock) ||
        (selectedStatus === "bespoke" && Boolean(p.isBespoke)) ||
        (selectedStatus === "preorder" && Boolean(p.isPreorder));

      return matchesSearch && matchesCategory && matchesStatus;
    });

    if (sortBy === "title-asc") {
      return [...filtered].sort((a, b) => a.title.localeCompare(b.title));
    }
    if (sortBy === "price-asc") {
      return [...filtered].sort(
        (a, b) => (a.discountedPrice || a.price) - (b.discountedPrice || b.price)
      );
    }
    if (sortBy === "price-desc") {
      return [...filtered].sort(
        (a, b) => (b.discountedPrice || b.price) - (a.discountedPrice || a.price)
      );
    }
    return filtered;
  }, [products, searchQuery, selectedCategory, selectedStatus, sortBy]);

  const hasActiveFilters =
    searchQuery.trim() !== "" ||
    selectedCategory !== "all" ||
    selectedStatus !== "all" ||
    sortBy !== "default";

  const resetFilters = () => {
    setSearchQuery("");
    setSelectedCategory("all");
    setSelectedStatus("all");
    setSortBy("default");
  };

  const handleProductCreated = (newProduct: Product) => {
    setProducts((prev) => [newProduct, ...prev.filter((p) => p.id !== newProduct.id)]);
  };

  const handleProductUpdated = (updatedProduct: Product) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === updatedProduct.id ? updatedProduct : p))
    );
  };

  const handleConfirmDelete = async () => {
    if (!productToDelete) return;
    setIsDeleting(true);
    try {
      const res = await fetch(`/api/admin/products?id=${productToDelete.id}`, {
        method: "DELETE",
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Failed to delete product.");
      }

      setProducts((prev) => prev.filter((p) => p.id !== productToDelete.id));
      showToast.success(`"${productToDelete.title}" removed.`);
      setProductToDelete(null);
    } catch (err: any) {
      showToast.error(err.message || "Failed to delete product.");
    } finally {
      setIsDeleting(false);
    }
  };

  const copySlugLink = (slugString: string) => {
    if (typeof window !== "undefined") {
      const url = `${window.location.origin}/shop-details/${slugString}`;
      navigator.clipboard.writeText(url);
      showToast.success("Product link copied.");
    }
  };

  // Desktop Table Columns (matching /my-account orders table style)
  const columns: ColumnDef<Product>[] = useMemo(
    () => [
      {
        accessorKey: "title",
        header: "Creation",
        meta: { className: "min-w-[260px]", align: "left" },
        cell: ({ row }) => {
          const p = row.original;
          const effectiveSlug = p.slug || slugify(p.title);
          const thumb =
            p.imgs?.thumbnails?.[0] ||
            p.imgs?.previews?.[0] ||
            "/images/products/product-1-sm-1.png";

          return (
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E3C9A8]/70 relative flex-shrink-0 bg-[#FFFAF5]">
                <Image
                  src={thumb}
                  alt={p.title}
                  fill
                  className="object-contain p-0.5"
                />
              </div>
              <div className="min-w-0">
                <p
                  className="text-xs sm:text-sm font-medium text-[#2A1E17] truncate max-w-[240px]"
                  title={p.title}
                >
                  {p.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  {p.badge && (
                    <span className="text-[10px] font-medium text-[#C4896A]">
                      {p.badge}
                    </span>
                  )}
                  <button
                    type="button"
                    onClick={() => copySlugLink(effectiveSlug)}
                    className="inline-flex items-center gap-1 text-[10px] text-[#8C7A6B] hover:text-[#C4896A] font-mono transition-colors cursor-pointer truncate max-w-[160px]"
                    title="Copy product URL"
                  >
                    <span className="truncate">/{effectiveSlug}</span>
                  </button>
                </div>
              </div>
            </div>
          );
        },
      },
      {
        accessorKey: "category",
        header: "Category",
        meta: { className: "w-[170px] whitespace-nowrap", align: "left" },
        cell: ({ row }) => (
          <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-medium bg-[#FEF5EC] text-[#7A583A] border border-[#E3C9A8]/60 whitespace-nowrap">
            {row.original.category || "Uncategorized"}
          </span>
        ),
      },
      {
        accessorKey: "price",
        header: "Price",
        meta: { className: "w-[120px] whitespace-nowrap", align: "right" },
        cell: ({ row }) => {
          const p = row.original;
          const activePrice = p.discountedPrice || p.price;
          const hasDiscount = p.price > activePrice;

          return (
            <div className="text-right whitespace-nowrap">
              <span
                className="font-bold text-sm text-[#2A1E17] block"
                style={{ fontFamily: "'Cinzel', serif" }}
              >
                ${activePrice.toFixed(2)}
              </span>
              {hasDiscount && (
                <span className="text-[10px] text-[#A09082] line-through block">
                  ${p.price.toFixed(2)}
                </span>
              )}
            </div>
          );
        },
      },
      {
        accessorKey: "inStock",
        header: "Status",
        meta: { className: "w-[150px] whitespace-nowrap", align: "center" },
        cell: ({ row }) => {
          const p = row.original;
          return (
            <div className="flex flex-col items-center gap-1">
              <span
                className={`inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border whitespace-nowrap ${
                  p.inStock
                    ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                    : "bg-rose-50 text-rose-700 border-rose-200"
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    p.inStock ? "bg-emerald-500" : "bg-rose-500"
                  }`}
                />
                <span>{p.inStock ? "In Stock" : "Out of Stock"}</span>
              </span>
              {(p.isBespoke || p.isPreorder) && (
                <span className="text-[10px] text-[#8C5D3B]">
                  {p.isPreorder ? "Pre-Order" : "Bespoke"}
                </span>
              )}
            </div>
          );
        },
      },
      {
        id: "actions",
        header: "Actions",
        enableSorting: false,
        meta: { className: "w-[180px] whitespace-nowrap", align: "right" },
        cell: ({ row }) => {
          const p = row.original;
          const effectiveSlug = p.slug || slugify(p.title);

          return (
            <div className="flex items-center justify-end gap-1.5">
              <Link
                href={`/shop-details/${effectiveSlug}`}
                target="_blank"
                rel="noopener noreferrer"
                className="py-1.5 px-3 rounded-full text-[11px] font-semibold border border-[#E3C9A8] text-[#7A6B5D] hover:text-[#2A1E17] hover:border-[#C4896A] transition-colors whitespace-nowrap"
                title="View on storefront"
              >
                View
              </Link>
              <button
                type="button"
                onClick={() => setEditingProduct(p)}
                className="py-1.5 px-3 rounded-full text-[11px] font-semibold border border-[#C4896A] text-[#C4896A] hover:bg-[#3D2B1F] hover:text-[#E3C9A8] hover:border-[#3D2B1F] transition-colors cursor-pointer whitespace-nowrap"
              >
                Edit
              </button>
              <button
                type="button"
                onClick={() => setProductToDelete(p)}
                aria-label={`Delete ${p.title}`}
                title="Delete product"
                className="p-1.5 rounded-full border border-rose-200 text-rose-600 hover:bg-rose-50 hover:border-rose-300 transition-colors cursor-pointer"
              >
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
                </svg>
              </button>
            </div>
          );
        },
      },
    ],
    []
  );

  // Mobile pagination slice
  const mobilePageCount = Math.max(1, Math.ceil(filteredProducts.length / MOBILE_PAGE_SIZE));
  const paginatedMobileProducts = useMemo(() => {
    const start = mobilePage * MOBILE_PAGE_SIZE;
    return filteredProducts.slice(start, start + MOBILE_PAGE_SIZE);
  }, [filteredProducts, mobilePage]);

  return (
    <div className="space-y-5">
      {/* ── Minimal Header ── */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1
            className="text-xl sm:text-2xl font-semibold text-[#2A1E17]"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            Products & Creations
          </h1>
          <p className="text-xs text-[#7A6B5D] mt-0.5">
            {stats.total} {stats.total === 1 ? "creation" : "creations"} · {stats.inStock} in stock
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-full bg-[#3D2B1F] hover:bg-[#C4896A] text-[#FAF6F0] text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer self-start sm:self-auto shadow-xs"
          style={{ fontFamily: "'Cinzel', serif" }}
        >
          <span>+</span>
          <span>Add Product</span>
        </button>
      </div>

      {/* ── Quick Filter Pills ── */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { id: "all" as StatusFilter, label: "All", count: stats.total },
          { id: "in-stock" as StatusFilter, label: "In Stock", count: stats.inStock },
          { id: "out-of-stock" as StatusFilter, label: "Out of Stock", count: stats.outOfStock },
          { id: "bespoke" as StatusFilter, label: "Bespoke", count: stats.bespoke },
        ].map((pill) => {
          const active = selectedStatus === pill.id;
          return (
            <button
              key={pill.id}
              type="button"
              onClick={() => setSelectedStatus(pill.id)}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                active
                  ? "bg-[#3D2B1F] text-white border-[#3D2B1F]"
                  : "bg-white text-[#5C4D42] border-[#E3C9A8]/70 hover:border-[#C4896A]"
              }`}
            >
              <span>{pill.label}</span>
              <span
                className={`text-[10px] px-1.5 py-0.2 rounded-full ${
                  active ? "bg-white/20 text-white" : "bg-[#FAF5EF] text-[#8C7A6B]"
                }`}
              >
                {pill.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* ── Search & Headless UI Dropdown Filters ── */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center gap-3 p-3 rounded-2xl bg-white border border-[#E3C9A8]/60 shadow-[0_2px_12px_rgba(61,43,31,0.03)]">
        {/* Search Input */}
        <div className="relative flex-1 min-w-0">
          <div className="absolute inset-y-0 left-3.5 flex items-center pointer-events-none text-[#8C7A6B]">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="11" cy="11" r="8" />
              <line x1="21" y1="21" x2="16.65" y2="16.65" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by title, category, material, or slug..."
            className="w-full h-10 pl-9 pr-8 rounded-xl border border-[#E3C9A8]/70 text-xs sm:text-sm text-[#2A1E17] placeholder:text-[#A09082] focus:outline-none focus:border-[#C4896A] bg-[#FFFAF5]/50"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              aria-label="Clear search"
              className="absolute inset-y-0 right-2.5 flex items-center text-[#8C7A6B] hover:text-[#2A1E17] cursor-pointer"
            >
              ✕
            </button>
          )}
        </div>

        {/* Dropdown Controls */}
        <div className="grid grid-cols-1 sm:grid-cols-3 lg:flex items-center gap-2.5">
          <AtelierDropdown
            items={categoryItems}
            selectedId={selectedCategory}
            onSelect={setSelectedCategory}
            placeholder="Category"
            searchable={categoryItems.length > 6}
            className="w-full lg:w-48"
            buttonClassName="h-10 py-2 px-3.5 text-xs rounded-xl border-[#E3C9A8]/70"
          />

          <AtelierDropdown
            items={statusItems}
            selectedId={selectedStatus}
            onSelect={(id) => setSelectedStatus(id as StatusFilter)}
            placeholder="Status"
            className="w-full lg:w-40"
            buttonClassName="h-10 py-2 px-3.5 text-xs rounded-xl border-[#E3C9A8]/70"
          />

          <AtelierDropdown
            items={sortItems}
            selectedId={sortBy}
            onSelect={(id) => setSortBy(id as SortOption)}
            placeholder="Sort"
            align="right"
            className="w-full lg:w-44"
            buttonClassName="h-10 py-2 px-3.5 text-xs rounded-xl border-[#E3C9A8]/70"
          />

          {hasActiveFilters && (
            <button
              type="button"
              onClick={resetFilters}
              className="h-10 px-3.5 rounded-xl text-xs font-medium text-[#C4896A] hover:bg-[#FEF5EC] transition-colors cursor-pointer whitespace-nowrap"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* ── Content: Loading / Empty / Table & Mobile Cards ── */}
      {isLoading ? (
        <div className="py-16 text-center bg-white rounded-2xl border border-[#E3C9A8]/60">
          <div className="w-7 h-7 border-2 border-[#C4896A]/30 border-t-[#C4896A] rounded-full animate-spin mx-auto mb-3" />
          <p
            className="text-xs tracking-wider uppercase text-[#7A6B5D]"
            style={{ fontFamily: "'Cinzel', serif" }}
          >
            Loading Products...
          </p>
        </div>
      ) : filteredProducts.length === 0 ? (
        <div className="py-14 px-6 text-center bg-white rounded-2xl border border-[#E3C9A8]/60 space-y-3">
          <p className="text-sm font-medium text-[#2A1E17]">
            {products.length === 0
              ? "No products in your catalogue yet."
              : "No products match your current filters."}
          </p>
          {hasActiveFilters ? (
            <button
              type="button"
              onClick={resetFilters}
              className="px-4 py-2 rounded-full border border-[#E3C9A8] text-xs font-semibold text-[#C4896A] hover:bg-[#FFFAF5] transition-colors cursor-pointer"
            >
              Reset Filters
            </button>
          ) : (
            <button
              type="button"
              onClick={() => setIsAddModalOpen(true)}
              className="px-5 py-2 rounded-full bg-[#3D2B1F] text-white text-xs font-semibold uppercase tracking-wider hover:bg-[#C4896A] transition-colors cursor-pointer"
            >
              + Add Your First Product
            </button>
          )}
        </div>
      ) : (
        <>
          {/* ── MOBILE VIEW: Zero Horizontal Scroll Cards ── */}
          <div className="block md:hidden space-y-3.5">
            {paginatedMobileProducts.map((p) => {
              const effectiveSlug = p.slug || slugify(p.title);
              const thumb =
                p.imgs?.thumbnails?.[0] ||
                p.imgs?.previews?.[0] ||
                "/images/products/product-1-sm-1.png";
              const activePrice = p.discountedPrice || p.price;
              const hasDiscount = p.price > activePrice;

              return (
                <div
                  key={p.id}
                  className="bg-white rounded-2xl border border-[#E3C9A8]/70 p-4 shadow-[0_4px_16px_rgba(61,43,31,0.03)] space-y-3"
                >
                  {/* Top Row: Image, Title & Status */}
                  <div className="flex items-start gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#E3C9A8]/70 bg-[#FFFAF5] relative flex-shrink-0">
                      <Image
                        src={thumb}
                        alt={p.title}
                        fill
                        className="object-contain p-1"
                      />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="text-sm font-semibold text-[#2A1E17] leading-snug line-clamp-2">
                          {p.title}
                        </h3>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wider border flex-shrink-0 ${
                            p.inStock
                              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
                              : "bg-rose-50 text-rose-700 border-rose-200"
                          }`}
                        >
                          {p.inStock ? "In Stock" : "Out"}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => copySlugLink(effectiveSlug)}
                        className="text-[11px] font-mono text-[#8C7A6B] hover:text-[#C4896A] truncate block max-w-full mt-0.5"
                      >
                        /{effectiveSlug}
                      </button>
                    </div>
                  </div>

                  {/* Meta Row: Category & Price */}
                  <div className="flex items-center justify-between pt-2 border-t border-[#E3C9A8]/30">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-[#FEF5EC] text-[#7A583A] border border-[#E3C9A8]/60">
                      {p.category || "Uncategorized"}
                    </span>

                    <div className="flex items-baseline gap-1.5">
                      {hasDiscount && (
                        <span className="text-xs text-[#A09082] line-through">
                          ${p.price.toFixed(2)}
                        </span>
                      )}
                      <span
                        className="text-sm font-bold text-[#2A1E17]"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        ${activePrice.toFixed(2)}
                      </span>
                    </div>
                  </div>

                  {/* Actions Row */}
                  <div className="flex items-center gap-2 pt-1">
                    <Link
                      href={`/shop-details/${effectiveSlug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex-1 py-2 px-3 rounded-full text-center text-[11px] font-semibold border border-[#E3C9A8] text-[#7A6B5D] hover:text-[#2A1E17] transition-colors"
                    >
                      View
                    </Link>
                    <button
                      type="button"
                      onClick={() => setEditingProduct(p)}
                      className="flex-1 py-2 px-3 rounded-full text-[11px] font-semibold border border-[#C4896A] text-[#C4896A] hover:bg-[#3D2B1F] hover:text-[#E3C9A8] hover:border-[#3D2B1F] transition-colors cursor-pointer"
                    >
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setProductToDelete(p)}
                      aria-label={`Delete ${p.title}`}
                      className="py-2 px-3 rounded-full text-[11px] font-semibold border border-rose-200 text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              );
            })}

            {/* Mobile Pagination */}
            {mobilePageCount > 1 && (
              <div className="flex items-center justify-between pt-2 text-xs text-[#7A6B5D]">
                <span>
                  Page <strong className="text-[#2A1E17]">{mobilePage + 1}</strong> of{" "}
                  <strong className="text-[#2A1E17]">{mobilePageCount}</strong>
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setMobilePage((p) => Math.max(0, p - 1))}
                    disabled={mobilePage === 0}
                    className="px-3.5 py-1.5 rounded-full border border-[#E3C9A8] text-[#3D2B1F] disabled:opacity-30"
                  >
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobilePage((p) => Math.min(mobilePageCount - 1, p + 1))}
                    disabled={mobilePage >= mobilePageCount - 1}
                    className="px-3.5 py-1.5 rounded-full border border-[#E3C9A8] text-[#3D2B1F] disabled:opacity-30"
                  >
                    Next
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* ── DESKTOP VIEW: Shared AtelierTable (TanStack Table) ── */}
          <div className="hidden md:block">
            <AtelierTable
              data={filteredProducts}
              columns={columns}
              pageSize={8}
              emptyMessage="No products found."
            />
          </div>
        </>
      )}

      {/* ── Add / Edit Modals ── */}
      <AddProductModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onProductCreated={handleProductCreated}
      />

      <EditProductModal
        isOpen={!!editingProduct}
        product={editingProduct}
        onClose={() => setEditingProduct(null)}
        onProductUpdated={handleProductUpdated}
      />

      {/* ── Delete Confirmation Modal (Headless UI Dialog) ── */}
      <Transition appear show={!!productToDelete} as={Fragment}>
        <Dialog
          as="div"
          className="relative z-50"
          onClose={() => !isDeleting && setProductToDelete(null)}
        >
          <TransitionChild
            as={Fragment}
            enter="ease-out duration-200"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-150"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-black/45 backdrop-blur-sm" />
          </TransitionChild>

          <div className="fixed inset-0 overflow-y-auto p-4">
            <div className="flex min-h-full items-center justify-center">
              <TransitionChild
                as={Fragment}
                enter="ease-out duration-200"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-150"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <DialogPanel className="w-full max-w-md rounded-2xl bg-white border border-[#E3C9A8] shadow-2xl p-6 space-y-5">
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-rose-600 block">
                      Confirm Deletion
                    </span>
                    <h3
                      className="text-lg font-semibold text-[#2A1E17]"
                      style={{ fontFamily: "'Cinzel', serif" }}
                    >
                      Delete "{productToDelete?.title}"?
                    </h3>
                    <p className="text-xs text-[#7A6B5D] leading-relaxed">
                      This will permanently remove the product from the database. This action cannot be undone.
                    </p>
                  </div>

                  {productToDelete && (
                    <div className="p-3 rounded-xl bg-[#FFFAF5] border border-[#E3C9A8]/60 flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg overflow-hidden border border-[#E3C9A8] bg-white relative flex-shrink-0">
                        <Image
                          src={
                            productToDelete.imgs?.thumbnails?.[0] ||
                            productToDelete.imgs?.previews?.[0] ||
                            "/images/products/product-1-sm-1.png"
                          }
                          alt={productToDelete.title}
                          fill
                          className="object-contain p-0.5"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold text-[#2A1E17] truncate">
                          {productToDelete.title}
                        </p>
                        <p className="text-[11px] text-[#7A6B5D]">
                          {productToDelete.category} · $
                          {(productToDelete.discountedPrice || productToDelete.price).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="flex items-center justify-end gap-2.5 pt-1">
                    <button
                      type="button"
                      onClick={() => setProductToDelete(null)}
                      disabled={isDeleting}
                      className="px-4 py-2 rounded-full border border-[#E3C9A8] text-xs font-semibold text-[#7A6B5D] hover:bg-[#FFFAF5] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="button"
                      onClick={handleConfirmDelete}
                      disabled={isDeleting}
                      className="px-5 py-2 rounded-full bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                    >
                      {isDeleting && (
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      )}
                      <span>{isDeleting ? "Deleting..." : "Delete"}</span>
                    </button>
                  </div>
                </DialogPanel>
              </TransitionChild>
            </div>
          </div>
        </Dialog>
      </Transition>
    </div>
  );
}
