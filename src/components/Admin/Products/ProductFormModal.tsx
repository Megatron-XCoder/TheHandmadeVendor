"use client";
import React, { useState, useEffect, useRef, Fragment } from "react";
import Image from "next/image";
import {
  Dialog,
  DialogPanel,
  Transition,
  TransitionChild,
} from "@headlessui/react";
import AtelierDropdown, { DropdownItem } from "@/components/Common/AtelierDropdown";
import { Product } from "@/types/product";
import { slugify } from "@/utils/slugify";
import { showToast } from "@/utils/toast";

interface ProductFormModalProps {
  isOpen: boolean;
  mode: "add" | "edit";
  product?: Product | null;
  onClose: () => void;
  onSuccess: (product: Product) => void;
}

const CATEGORY_OPTIONS: DropdownItem[] = [
  { id: "Leather Goods", label: "Leather Goods" },
  { id: "Fine Jewelry & Rings", label: "Fine Jewelry & Rings" },
  { id: "Horology & Timepieces", label: "Horology & Timepieces" },
  { id: "Ceramics & Stoneware", label: "Ceramics & Stoneware" },
  { id: "Textiles & Heirlooms", label: "Textiles & Heirlooms" },
  { id: "Woodcraft & Furniture", label: "Woodcraft & Furniture" },
  { id: "Custom Collection", label: "Custom Collection", sublabel: "Enter a bespoke category name" },
];

const BADGE_OPTIONS: DropdownItem[] = [
  { id: "Masterpiece", label: "Masterpiece" },
  { id: "Heritage", label: "Heritage" },
  { id: "Limited Edition", label: "Limited Edition" },
  { id: "Atelier Classic", label: "Atelier Classic" },
  { id: "New Arrival", label: "New Arrival" },
  { id: "Bespoke", label: "Bespoke" },
  { id: "One of a Kind", label: "One of a Kind" },
  { id: "Collector's Choice", label: "Collector's Choice" },
  { id: "Curated Edition", label: "Curated Edition" },
];

const SUGGESTED_FINISHES = [
  { name: "Vintage Cognac", hex: "#9E5B32" },
  { name: "Tuscan Ochre", hex: "#C4896A" },
  { name: "Espresso", hex: "#3D2B1F" },
  { name: "Champagne Gold", hex: "#D4AF37" },
  { name: "Obsidian", hex: "#1F1A17" },
];

interface FinishItem {
  name: string;
  hex: string;
}

export default function ProductFormModal({
  isOpen,
  mode,
  product = null,
  onClose,
  onSuccess,
}: ProductFormModalProps) {
  const isEdit = mode === "edit";

  // Basic Info
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [isSlugManual, setIsSlugManual] = useState(false);
  const [category, setCategory] = useState("Leather Goods");
  const [customCategory, setCustomCategory] = useState("");
  const [material, setMaterial] = useState("");
  const [badge, setBadge] = useState("Masterpiece");

  // Pricing & Availability
  const [price, setPrice] = useState("");
  const [discountedPrice, setDiscountedPrice] = useState("");
  const [inStock, setInStock] = useState(true);
  const [isBespoke, setIsBespoke] = useState(true);
  const [isPreorder, setIsPreorder] = useState(false);

  // Media
  const [thumbnails, setThumbnails] = useState<string[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // Finishes
  const [finishes, setFinishes] = useState<FinishItem[]>([]);
  const [newFinishName, setNewFinishName] = useState("");
  const [newFinishHex, setNewFinishHex] = useState("#C4896A");

  // Story & Specifications
  const [description, setDescription] = useState("");
  const [details, setDetails] = useState("");
  const [dimensions, setDimensions] = useState("");
  const [hardware, setHardware] = useState("");
  const [care, setCare] = useState("");
  const [showSpecs, setShowSpecs] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Reset or populate form when modal opens or product changes
  useEffect(() => {
    if (!isOpen) return;

    if (isEdit && product) {
      setTitle(product.title || "");
      setSlug(product.slug || slugify(product.title || ""));
      setIsSlugManual(true);
      setPrice(product.price ? String(product.price) : "");
      setDiscountedPrice(
        product.discountedPrice && product.discountedPrice !== product.price
          ? String(product.discountedPrice)
          : ""
      );

      const knownCat = CATEGORY_OPTIONS.some(
        (c) => c.id === product.category && c.id !== "Custom Collection"
      );
      if (knownCat && product.category) {
        setCategory(product.category);
        setCustomCategory("");
      } else if (product.category) {
        setCategory("Custom Collection");
        setCustomCategory(product.category);
      } else {
        setCategory("Leather Goods");
        setCustomCategory("");
      }

      setMaterial(product.material || "");
      setBadge(product.badge || "Masterpiece");
      setInStock(product.inStock ?? true);
      setIsBespoke(product.isBespoke ?? false);
      setIsPreorder(product.isPreorder ?? false);
      setThumbnails(product.imgs?.thumbnails || []);
      setPreviews(product.imgs?.previews || []);
      setFinishes(product.finishes || []);
      setDescription(product.description || "");
      setDetails(product.details || "");
      setDimensions(product.dimensions || "");
      setHardware(product.hardware || "");
      setCare(product.care || "");
      setShowSpecs(
        Boolean(product.details || product.dimensions || product.hardware || product.care)
      );
    } else if (!isEdit) {
      setTitle("");
      setSlug("");
      setIsSlugManual(false);
      setCategory("Leather Goods");
      setCustomCategory("");
      setMaterial("");
      setBadge("Masterpiece");
      setPrice("");
      setDiscountedPrice("");
      setInStock(true);
      setIsBespoke(true);
      setIsPreorder(false);
      setThumbnails([]);
      setPreviews([]);
      setFinishes([
        { name: "Vintage Cognac", hex: "#9E5B32" },
        { name: "Espresso", hex: "#3D2B1F" },
      ]);
      setDescription("");
      setDetails("");
      setDimensions("");
      setHardware("");
      setCare("");
      setShowSpecs(false);
    }
  }, [isOpen, isEdit, product]);

  const handleTitleChange = (val: string) => {
    setTitle(val);
    if (!isSlugManual) {
      setSlug(slugify(val));
    }
  };

  const handleFileUpload = async (files: FileList | null) => {
    if (!files || files.length === 0) return;
    setIsUploading(true);

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        const formData = new FormData();
        formData.append("file", file);

        const res = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = await res.json();

        if (!res.ok) {
          throw new Error(data.error || "Failed to upload image.");
        }

        const newThumb = data.image?.thumbnail_url || data.image?.secure_url || data.image?.url;
        const newPreview = data.image?.preview_url || data.image?.secure_url || data.image?.url;

        if (newThumb) {
          setThumbnails((prev) => [...prev, newThumb]);
          setPreviews((prev) => [...prev, newPreview || newThumb]);
        }
      }
      showToast.success("Image uploaded successfully.");
    } catch (err: any) {
      showToast.error(err.message || "Image upload failed.");
    } finally {
      setIsUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = "";
    }
  };

  const removeImage = (index: number) => {
    setThumbnails((prev) => prev.filter((_, i) => i !== index));
    setPreviews((prev) => prev.filter((_, i) => i !== index));
  };

  const setPrimaryImage = (index: number) => {
    if (index === 0) return;
    setThumbnails((prev) => {
      const next = [...prev];
      const [picked] = next.splice(index, 1);
      return [picked, ...next];
    });
    setPreviews((prev) => {
      const next = [...prev];
      const [picked] = next.splice(index, 1);
      return [picked, ...next];
    });
  };

  const addFinish = (name = newFinishName, hex = newFinishHex) => {
    const trimmed = name.trim();
    if (!trimmed) {
      showToast.error("Enter a finish name first.");
      return;
    }
    if (finishes.some((f) => f.name.toLowerCase() === trimmed.toLowerCase())) {
      showToast.error(`"${trimmed}" is already added.`);
      return;
    }
    setFinishes((prev) => [...prev, { name: trimmed, hex }]);
    if (name === newFinishName) setNewFinishName("");
  };

  const removeFinish = (index: number) => {
    setFinishes((prev) => prev.filter((_, i) => i !== index));
  };

  const numPrice = Number(price);
  const numDiscount = discountedPrice ? Number(discountedPrice) : 0;
  const discountPercent =
    numPrice > 0 && numDiscount > 0 && numDiscount < numPrice
      ? Math.round(((numPrice - numDiscount) / numPrice) * 100)
      : 0;
  const hasInvalidDiscount = numPrice > 0 && numDiscount > numPrice;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      showToast.error("Product title is required.");
      return;
    }
    if (!price || isNaN(numPrice) || numPrice <= 0) {
      showToast.error("Please enter a valid price.");
      return;
    }
    if (hasInvalidDiscount) {
      showToast.error("Sale price cannot exceed regular price.");
      return;
    }

    const finalCategory =
      category === "Custom Collection" ? customCategory.trim() : category;

    if (!finalCategory) {
      showToast.error("Please specify a category.");
      return;
    }

    const payload = {
      ...(isEdit && product ? { id: product.id } : {}),
      title: title.trim(),
      slug: slug.trim() || slugify(title),
      price: numPrice,
      discountedPrice: numDiscount > 0 ? numDiscount : numPrice,
      category: finalCategory,
      material: material.trim() || "Artisanal Materials",
      badge,
      inStock,
      isBespoke,
      isPreorder,
      description: description.trim(),
      details: details.trim(),
      dimensions: dimensions.trim(),
      hardware: hardware.trim(),
      care: care.trim(),
      imgs: {
        thumbnails:
          thumbnails.length > 0 ? thumbnails : ["/images/products/product-1-sm-1.png"],
        previews:
          previews.length > 0 ? previews : ["/images/products/product-1-bg-1.png"],
      },
      finishes,
    };

    setIsSubmitting(true);
    try {
      const res = await fetch("/api/admin/products", {
        method: isEdit ? "PUT" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || `Failed to ${isEdit ? "update" : "create"} product.`);
      }

      showToast.success(
        isEdit
          ? `"${title.trim()}" updated.`
          : `"${title.trim()}" added to catalogue.`
      );
      onSuccess(data.product);
      onClose();
    } catch (err: any) {
      showToast.error(err.message || "Operation failed.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Transition appear show={isOpen} as={Fragment}>
      <Dialog as="div" className="relative z-50" onClose={() => !isSubmitting && onClose()}>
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

        <div className="fixed inset-0 overflow-y-auto p-3 sm:p-6">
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
              <DialogPanel className="w-full max-w-3xl rounded-2xl bg-white border border-[#E3C9A8]/80 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
                {/* Header */}
                <div className="px-5 sm:px-6 py-4 border-b border-[#E3C9A8]/50 bg-[#FFFAF5] flex items-center justify-between flex-shrink-0">
                  <div>
                    <span className="text-[10px] font-semibold uppercase tracking-[0.18em] text-[#C4896A] block">
                      {isEdit ? "Edit Creation" : "New Creation"}
                    </span>
                    <h2
                      className="text-base sm:text-lg font-semibold text-[#2A1E17]"
                      style={{ fontFamily: "'Cinzel', serif" }}
                    >
                      {isEdit ? product?.title || "Edit Product" : "Add Product"}
                    </h2>
                  </div>
                  <button
                    type="button"
                    onClick={onClose}
                    disabled={isSubmitting}
                    aria-label="Close modal"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#7A6B5D] hover:text-[#2A1E17] hover:bg-[#FEF5EC] transition-colors cursor-pointer"
                  >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M18 6L6 18M6 6L18 18" />
                    </svg>
                  </button>
                </div>

                {/* Form Body */}
                <form onSubmit={handleSubmit} className="overflow-y-auto p-5 sm:p-6 space-y-6 flex-1">
                  {/* 1. Core Identity */}
                  <div className="space-y-4">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="sm:col-span-2 space-y-1.5">
                        <label className="text-xs font-medium text-[#3D2B1F] block">
                          Title <span className="text-[#C4896A]">*</span>
                        </label>
                        <input
                          type="text"
                          required
                          value={title}
                          onChange={(e) => handleTitleChange(e.target.value)}
                          placeholder="e.g. Tuscan Hand-Burnished Leather Satchel"
                          className="w-full h-10 px-3.5 rounded-xl border border-[#E3C9A8] text-xs sm:text-sm text-[#2A1E17] placeholder:text-[#A09082] focus:outline-none focus:border-[#C4896A] bg-[#FFFAF5]/40"
                        />
                      </div>

                      <div className="sm:col-span-2 space-y-1.5">
                        <div className="flex items-center justify-between">
                          <label className="text-xs font-medium text-[#3D2B1F]">
                            URL Slug
                          </label>
                          {isSlugManual && !isEdit && (
                            <button
                              type="button"
                              onClick={() => {
                                setIsSlugManual(false);
                                setSlug(slugify(title));
                              }}
                              className="text-[11px] text-[#C4896A] hover:underline cursor-pointer"
                            >
                              Auto-generate from title
                            </button>
                          )}
                        </div>
                        <div className="flex items-center rounded-xl border border-[#E3C9A8] bg-[#FAF5EF]/60 overflow-hidden text-xs">
                          <span className="px-3 text-[#8C7A6B] py-2.5 font-mono select-none border-r border-[#E3C9A8]/50">
                            /shop-details/
                          </span>
                          <input
                            type="text"
                            value={slug}
                            onChange={(e) => {
                              setIsSlugManual(true);
                              setSlug(slugify(e.target.value));
                            }}
                            placeholder="artisan-creation-slug"
                            className="flex-1 py-2 px-3 text-[#2A1E17] font-mono focus:outline-none bg-transparent min-w-0"
                          />
                        </div>
                      </div>

                      {/* Category Dropdown (Headless UI) */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[#3D2B1F] block">
                          Category <span className="text-[#C4896A]">*</span>
                        </label>
                        <AtelierDropdown
                          items={CATEGORY_OPTIONS}
                          selectedId={category}
                          onSelect={setCategory}
                          placeholder="Select category"
                          className="w-full"
                          buttonClassName="h-10 py-2 px-3.5 text-xs rounded-xl border-[#E3C9A8]"
                        />
                        {category === "Custom Collection" && (
                          <input
                            type="text"
                            required
                            value={customCategory}
                            onChange={(e) => setCustomCategory(e.target.value)}
                            placeholder="Enter custom category name..."
                            className="w-full h-10 px-3.5 rounded-xl border border-[#C4896A] text-xs text-[#2A1E17] bg-[#FFFAF5] focus:outline-none mt-1.5"
                          />
                        )}
                      </div>

                      {/* Badge Dropdown (Headless UI) */}
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[#3D2B1F] block">
                          Badge
                        </label>
                        <AtelierDropdown
                          items={BADGE_OPTIONS}
                          selectedId={badge}
                          onSelect={setBadge}
                          placeholder="Select badge"
                          className="w-full"
                          buttonClassName="h-10 py-2 px-3.5 text-xs rounded-xl border-[#E3C9A8]"
                        />
                      </div>

                      {/* Material */}
                      <div className="sm:col-span-2 space-y-1.5">
                        <label className="text-xs font-medium text-[#3D2B1F] block">
                          Material
                        </label>
                        <input
                          type="text"
                          value={material}
                          onChange={(e) => setMaterial(e.target.value)}
                          placeholder="e.g. Full-Grain Tuscan Leather, 18k Gold"
                          className="w-full h-10 px-3.5 rounded-xl border border-[#E3C9A8] text-xs sm:text-sm text-[#2A1E17] placeholder:text-[#A09082] focus:outline-none focus:border-[#C4896A] bg-[#FFFAF5]/40"
                        />
                      </div>
                    </div>
                  </div>

                  {/* 2. Pricing & Availability */}
                  <div className="space-y-4 pt-5 border-t border-[#E3C9A8]/40">
                    <div className="flex items-center justify-between">
                      <h3
                        className="text-xs font-semibold uppercase tracking-wider text-[#3D2B1F]"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        Pricing & Availability
                      </h3>
                      {discountPercent > 0 && (
                        <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                          {discountPercent}% off
                        </span>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[#3D2B1F] block">
                          Price (USD) <span className="text-[#C4896A]">*</span>
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8C7A6B] text-xs font-medium">
                            $
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0.01"
                            required
                            value={price}
                            onChange={(e) => setPrice(e.target.value)}
                            placeholder="580.00"
                            className="w-full h-10 pl-7 pr-3.5 rounded-xl border border-[#E3C9A8] text-xs sm:text-sm text-[#2A1E17] focus:outline-none focus:border-[#C4896A] bg-white font-mono"
                          />
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <label className="text-xs font-medium text-[#3D2B1F] block">
                          Sale Price (Optional)
                        </label>
                        <div className="relative">
                          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#C4896A] text-xs font-medium">
                            $
                          </span>
                          <input
                            type="number"
                            step="0.01"
                            min="0"
                            value={discountedPrice}
                            onChange={(e) => setDiscountedPrice(e.target.value)}
                            placeholder="Leave blank if no discount"
                            className={`w-full h-10 pl-7 pr-3.5 rounded-xl border text-xs sm:text-sm text-[#2A1E17] focus:outline-none bg-white font-mono ${
                              hasInvalidDiscount
                                ? "border-rose-400 focus:border-rose-500"
                                : "border-[#E3C9A8] focus:border-[#C4896A]"
                            }`}
                          />
                        </div>
                        {hasInvalidDiscount && (
                          <p className="text-[11px] text-rose-600">
                            Sale price should be lower than regular price.
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 pt-1">
                      <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[#3D2B1F]">
                        <input
                          type="checkbox"
                          checked={inStock}
                          onChange={(e) => setInStock(e.target.checked)}
                          className="rounded accent-[#3D2B1F] w-4 h-4 cursor-pointer"
                        />
                        <span>In Stock</span>
                      </label>

                      <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[#3D2B1F]">
                        <input
                          type="checkbox"
                          checked={isBespoke}
                          onChange={(e) => setIsBespoke(e.target.checked)}
                          className="rounded accent-[#C4896A] w-4 h-4 cursor-pointer"
                        />
                        <span>Bespoke Edition</span>
                      </label>

                      <label className="inline-flex items-center gap-2 cursor-pointer text-xs text-[#3D2B1F]">
                        <input
                          type="checkbox"
                          checked={isPreorder}
                          onChange={(e) => setIsPreorder(e.target.checked)}
                          className="rounded accent-[#C4896A] w-4 h-4 cursor-pointer"
                        />
                        <span>Pre-Order</span>
                      </label>
                    </div>
                  </div>

                  {/* 3. Product Imagery */}
                  <div className="space-y-3 pt-5 border-t border-[#E3C9A8]/40">
                    <div className="flex items-center justify-between">
                      <h3
                        className="text-xs font-semibold uppercase tracking-wider text-[#3D2B1F]"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        Product Images
                      </h3>
                      <span className="text-[11px] text-[#8C7A6B]">
                        First image is used as cover
                      </span>
                    </div>

                    <div
                      onClick={() => !isUploading && fileInputRef.current?.click()}
                      className="border border-dashed border-[#E3C9A8] hover:border-[#C4896A] rounded-xl p-4 text-center bg-[#FFFAF5]/50 hover:bg-[#FEF5EC]/50 transition-colors cursor-pointer"
                    >
                      <input
                        ref={fileInputRef}
                        type="file"
                        multiple
                        accept="image/jpeg,image/png,image/webp,image/avif"
                        onChange={(e) => handleFileUpload(e.target.files)}
                        disabled={isUploading}
                        className="hidden"
                      />
                      <div className="flex items-center justify-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-white border border-[#E3C9A8] text-[#C4896A] flex items-center justify-center flex-shrink-0">
                          {isUploading ? (
                            <span className="w-4 h-4 border-2 border-[#C4896A] border-t-transparent rounded-full animate-spin" />
                          ) : (
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                              <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
                              <polyline points="17 8 12 3 7 8" />
                              <line x1="12" y1="3" x2="12" y2="15" />
                            </svg>
                          )}
                        </div>
                        <div className="text-left">
                          <p className="text-xs font-medium text-[#2A1E17]">
                            {isUploading ? "Uploading..." : "Click to upload product photos"}
                          </p>
                          <p className="text-[11px] text-[#8C7A6B]">
                            JPEG, PNG, WEBP, AVIF
                          </p>
                        </div>
                      </div>
                    </div>

                    {thumbnails.length > 0 && (
                      <div className="grid grid-cols-3 sm:grid-cols-5 gap-2.5">
                        {thumbnails.map((imgUrl, idx) => (
                          <div
                            key={`${imgUrl}-${idx}`}
                            className="group relative aspect-square rounded-xl overflow-hidden border border-[#E3C9A8] bg-[#FEF5EC]"
                          >
                            <Image
                              src={imgUrl}
                              alt={`Product ${idx + 1}`}
                              fill
                              className="object-contain p-1"
                            />
                            {idx === 0 ? (
                              <span className="absolute bottom-1 left-1 bg-[#3D2B1F]/90 text-[#E3C9A8] text-[9px] font-semibold px-1.5 py-0.5 rounded uppercase">
                                Cover
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPrimaryImage(idx)}
                                className="absolute bottom-1 left-1 bg-white/90 text-[#3D2B1F] text-[9px] font-semibold px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer shadow-xs"
                              >
                                Set Cover
                              </button>
                            )}
                            <button
                              type="button"
                              onClick={() => removeImage(idx)}
                              aria-label="Remove image"
                              className="absolute top-1 right-1 w-5 h-5 rounded-full bg-rose-600 text-white text-[10px] flex items-center justify-center opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition-opacity cursor-pointer"
                            >
                              ✕
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* 4. Finishes */}
                  <div className="space-y-3 pt-5 border-t border-[#E3C9A8]/40">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <h3
                        className="text-xs font-semibold uppercase tracking-wider text-[#3D2B1F]"
                        style={{ fontFamily: "'Cinzel', serif" }}
                      >
                        Finishes & Tones
                      </h3>
                      <div className="flex flex-wrap items-center gap-1.5">
                        {SUGGESTED_FINISHES.filter(
                          (sf) => !finishes.some((f) => f.name.toLowerCase() === sf.name.toLowerCase())
                        )
                          .slice(0, 3)
                          .map((sf) => (
                            <button
                              key={sf.name}
                              type="button"
                              onClick={() => addFinish(sf.name, sf.hex)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full border border-[#E3C9A8]/70 bg-[#FFFAF5] hover:border-[#C4896A] text-[10px] text-[#7A6B5D] hover:text-[#2A1E17] transition-colors cursor-pointer"
                            >
                              <span
                                className="w-2 h-2 rounded-full"
                                style={{ backgroundColor: sf.hex }}
                              />
                              <span>+ {sf.name}</span>
                            </button>
                          ))}
                      </div>
                    </div>

                    {finishes.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {finishes.map((f, idx) => (
                          <span
                            key={idx}
                            className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full border border-[#E3C9A8] bg-white text-xs text-[#2A1E17]"
                          >
                            <span
                              className="w-3 h-3 rounded-full border border-black/15 shrink-0"
                              style={{ backgroundColor: f.hex }}
                            />
                            <span>{f.name}</span>
                            <button
                              type="button"
                              onClick={() => removeFinish(idx)}
                              aria-label={`Remove ${f.name}`}
                              className="text-[#A09082] hover:text-rose-600 cursor-pointer"
                            >
                              ✕
                            </button>
                          </span>
                        ))}
                      </div>
                    )}

                    <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                      <input
                        type="text"
                        value={newFinishName}
                        onChange={(e) => setNewFinishName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addFinish();
                          }
                        }}
                        placeholder="Custom finish name (e.g. Aged Brass)"
                        className="h-9 px-3 rounded-xl border border-[#E3C9A8] text-xs text-[#2A1E17] flex-1 focus:outline-none focus:border-[#C4896A]"
                      />
                      <div className="flex items-center gap-2">
                        <label className="flex items-center gap-1.5 border border-[#E3C9A8] rounded-xl px-2.5 h-9 bg-white cursor-pointer">
                          <input
                            type="color"
                            value={newFinishHex}
                            onChange={(e) => setNewFinishHex(e.target.value)}
                            className="w-5 h-5 border-0 rounded cursor-pointer p-0 bg-transparent"
                          />
                          <span className="text-[11px] font-mono text-[#7A6B5D]">
                            {newFinishHex}
                          </span>
                        </label>
                        <button
                          type="button"
                          onClick={() => addFinish()}
                          className="h-9 px-3.5 rounded-xl bg-[#FEF5EC] hover:bg-[#C4896A] hover:text-white text-[#C4896A] border border-[#E3C9A8] text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap"
                        >
                          + Add
                        </button>
                      </div>
                    </div>
                  </div>

                  {/* 5. Description & Optional Specifications */}
                  <div className="space-y-3 pt-5 border-t border-[#E3C9A8]/40">
                    <div className="space-y-1.5">
                      <label className="text-xs font-medium text-[#3D2B1F] block">
                        Short Description
                      </label>
                      <textarea
                        rows={2}
                        value={description}
                        onChange={(e) => setDescription(e.target.value)}
                        placeholder="Concise overview shown on the product page..."
                        className="w-full p-3 rounded-xl border border-[#E3C9A8] text-xs sm:text-sm text-[#2A1E17] placeholder:text-[#A09082] focus:outline-none focus:border-[#C4896A] bg-[#FFFAF5]/40"
                      />
                    </div>

                    <button
                      type="button"
                      onClick={() => setShowSpecs((prev) => !prev)}
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8C5D3B] hover:text-[#C4896A] cursor-pointer"
                    >
                      <span>{showSpecs ? "− Hide" : "+ Add"} Specifications & Care Details</span>
                    </button>

                    {showSpecs && (
                      <div className="space-y-3 pt-2">
                        <div className="space-y-1.5">
                          <label className="text-xs font-medium text-[#3D2B1F] block">
                            Craftsmanship & Provenance
                          </label>
                          <textarea
                            rows={2}
                            value={details}
                            onChange={(e) => setDetails(e.target.value)}
                            placeholder="Crafted by master artisans using heritage techniques..."
                            className="w-full p-3 rounded-xl border border-[#E3C9A8] text-xs text-[#2A1E17] focus:outline-none focus:border-[#C4896A] bg-[#FFFAF5]/40"
                          />
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                          <div className="space-y-1">
                            <label className="text-xs font-medium text-[#3D2B1F] block">
                              Dimensions
                            </label>
                            <input
                              type="text"
                              value={dimensions}
                              onChange={(e) => setDimensions(e.target.value)}
                              placeholder="e.g. 32 × 24 × 9 cm"
                              className="w-full h-9 px-3 rounded-xl border border-[#E3C9A8] text-xs text-[#2A1E17] focus:outline-none focus:border-[#C4896A]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-medium text-[#3D2B1F] block">
                              Hardware
                            </label>
                            <input
                              type="text"
                              value={hardware}
                              onChange={(e) => setHardware(e.target.value)}
                              placeholder="e.g. Solid Antiqued Brass"
                              className="w-full h-9 px-3 rounded-xl border border-[#E3C9A8] text-xs text-[#2A1E17] focus:outline-none focus:border-[#C4896A]"
                            />
                          </div>

                          <div className="space-y-1">
                            <label className="text-xs font-medium text-[#3D2B1F] block">
                              Care Guidance
                            </label>
                            <input
                              type="text"
                              value={care}
                              onChange={(e) => setCare(e.target.value)}
                              placeholder="e.g. Condition with beeswax"
                              className="w-full h-9 px-3 rounded-xl border border-[#E3C9A8] text-xs text-[#2A1E17] focus:outline-none focus:border-[#C4896A]"
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Footer */}
                  <div className="pt-4 border-t border-[#E3C9A8]/50 flex items-center justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={onClose}
                      disabled={isSubmitting}
                      className="px-4 py-2 rounded-full border border-[#E3C9A8] text-xs font-semibold text-[#7A6B5D] hover:bg-[#FFFAF5] transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting || isUploading}
                      className="px-6 py-2 rounded-full bg-[#3D2B1F] hover:bg-[#C4896A] text-white text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer disabled:opacity-50 flex items-center gap-2"
                      style={{ fontFamily: "'Cinzel', serif" }}
                    >
                      {isSubmitting && (
                        <span className="w-3.5 h-3.5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                      )}
                      <span>{isEdit ? "Save Changes" : "Publish Product"}</span>
                    </button>
                  </div>
                </form>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </Transition>
  );
}
