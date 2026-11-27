import { Product } from "@/types/product";
import { slugify } from "@/utils/slugify";
import { createClient } from "@/utils/supabase/server";

/**
 * Maps a raw PostgreSQL table row from `public.products` to the application's `Product` interface.
 */
export function mapDatabaseRowToProduct(row: any): Product {
  const price = Number(row.price || 0);
  const discountedPrice =
    row.discounted_price !== null && row.discounted_price !== undefined
      ? Number(row.discounted_price)
      : row.discountedPrice !== null && row.discountedPrice !== undefined
      ? Number(row.discountedPrice)
      : price;

  return {
    id: Number(row.id),
    slug: row.slug || slugify(row.title || `product-${row.id}`),
    title: row.title || "Untitled Creation",
    price,
    discountedPrice,
    category: row.category || "Curated Edition",
    material: row.material || "Artisanal Craft",
    badge: row.badge || "Bespoke",
    rating: Number(row.rating || 5.0),
    reviews: Number(row.reviews || 0),
    inStock: row.in_stock ?? true,
    isBespoke: row.is_bespoke ?? false,
    isPreorder: row.is_preorder ?? false,
    description: row.description || "",
    details: row.details || "",
    dimensions: row.dimensions || "",
    hardware: row.hardware || "",
    care: row.care || "",
    imgs: row.imgs || {
      thumbnails: ["/images/products/product-1-sm-1.png"],
      previews: ["/images/products/product-1-bg-1.png"],
    },
    finishes: Array.isArray(row.finishes) ? row.finishes : [],
  };
}

/**
 * Fetches all products directly from the Supabase database table `public.products`.
 * Returns an empty array if the table does not exist or an error occurs.
 */
export async function fetchAllProducts(): Promise<Product[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .order("id", { ascending: true });

    if (error) {
      console.warn("[Database fetchAllProducts Warning]:", error.message);
      return [];
    }

    if (!data || !Array.isArray(data)) {
      return [];
    }

    return data.map(mapDatabaseRowToProduct);
  } catch (err: any) {
    console.error("[Database fetchAllProducts Exception]:", err.message || err);
    return [];
  }
}

/**
 * Finds a single product by its SEO-friendly slug directly in the Supabase database.
 */
export async function findProductBySlug(slug: string): Promise<Product | null> {
  if (!slug) return null;
  const cleanSlug = slug.toLowerCase().trim();

  try {
    const supabase = await createClient();
    // 1. Try direct slug match
    const { data: exactMatch, error: exactError } = await supabase
      .from("products")
      .select("*")
      .eq("slug", cleanSlug)
      .maybeSingle();

    if (!exactError && exactMatch) {
      return mapDatabaseRowToProduct(exactMatch);
    }

    // 2. Fallback: fetch all and match against slugified title or alternate slug
    const all = await fetchAllProducts();
    const fallback = all.find(
      (p) =>
        (p.slug && p.slug.toLowerCase() === cleanSlug) ||
        slugify(p.title) === cleanSlug
    );

    return fallback || null;
  } catch (err: any) {
    console.error("[Database findProductBySlug Exception]:", err.message || err);
    return null;
  }
}

/**
 * Finds a single product by its numeric ID directly in the Supabase database.
 */
export async function findProductById(id: number): Promise<Product | null> {
  if (!id) return null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .maybeSingle();

    if (error || !data) {
      return null;
    }

    return mapDatabaseRowToProduct(data);
  } catch (err: any) {
    console.error("[Database findProductById Exception]:", err.message || err);
    return null;
  }
}

/**
 * Inserts a new product directly into the Supabase database table `public.products`.
 */
export async function createProductInDb(productData: Partial<Product>): Promise<Product> {
  const supabase = await createClient();

  const title = productData.title?.trim() || "Untitled Creation";
  const slug = productData.slug?.trim() || slugify(title);
  const price = Number(productData.price || 0);
  const discountedPrice =
    productData.discountedPrice !== undefined ? Number(productData.discountedPrice) : price;

  const payload: any = {
    slug,
    title,
    price,
    discounted_price: discountedPrice,
    category: productData.category?.trim() || "Curated Edition",
    material: productData.material?.trim() || "Artisanal Composite",
    badge: productData.badge?.trim() || "Curated Edition",
    rating: Number(productData.rating || 5.0),
    reviews: Number(productData.reviews || 0),
    in_stock: productData.inStock ?? true,
    is_bespoke: productData.isBespoke ?? false,
    is_preorder: productData.isPreorder ?? false,
    description: productData.description?.trim() || "",
    details: productData.details?.trim() || "",
    dimensions: productData.dimensions?.trim() || "",
    hardware: productData.hardware?.trim() || "",
    care: productData.care?.trim() || "",
    imgs: productData.imgs || {
      thumbnails: ["/images/products/product-1-sm-1.png"],
      previews: ["/images/products/product-1-bg-1.png"],
    },
    finishes: productData.finishes || [],
  };

  const { data, error } = await supabase
    .from("products")
    .insert([payload])
    .select()
    .single();

  if (error) {
    throw new Error(`Database error saving product: ${error.message}`);
  }

  return mapDatabaseRowToProduct(data);
}

/**
 * Updates an existing product in the Supabase database table `public.products`.
 */
export async function updateProductInDb(id: number, productData: Partial<Product>): Promise<Product> {
  const supabase = await createClient();

  const payload: any = {
    updated_at: new Date().toISOString(),
  };

  if (productData.title !== undefined) payload.title = productData.title.trim();
  if (productData.slug !== undefined) payload.slug = productData.slug.trim();
  if (productData.price !== undefined) payload.price = Number(productData.price);
  if (productData.discountedPrice !== undefined) {
    payload.discounted_price = Number(productData.discountedPrice);
  }
  if (productData.category !== undefined) payload.category = productData.category.trim();
  if (productData.material !== undefined) payload.material = productData.material.trim();
  if (productData.badge !== undefined) payload.badge = productData.badge.trim();
  if (productData.inStock !== undefined) payload.in_stock = Boolean(productData.inStock);
  if (productData.isBespoke !== undefined) payload.is_bespoke = Boolean(productData.isBespoke);
  if (productData.isPreorder !== undefined) payload.is_preorder = Boolean(productData.isPreorder);
  if (productData.description !== undefined) payload.description = productData.description.trim();
  if (productData.details !== undefined) payload.details = productData.details.trim();
  if (productData.dimensions !== undefined) payload.dimensions = productData.dimensions.trim();
  if (productData.hardware !== undefined) payload.hardware = productData.hardware.trim();
  if (productData.care !== undefined) payload.care = productData.care.trim();
  if (productData.imgs !== undefined) payload.imgs = productData.imgs;
  if (productData.finishes !== undefined) payload.finishes = productData.finishes;

  const { data, error } = await supabase
    .from("products")
    .update(payload)
    .eq("id", id)
    .select()
    .single();

  if (error) {
    throw new Error(`Database error updating product: ${error.message}`);
  }

  return mapDatabaseRowToProduct(data);
}

/**
 * Deletes a product by ID directly from the Supabase database table `public.products`.
 */
export async function deleteProductFromDb(id: number): Promise<boolean> {
  const supabase = await createClient();
  const { error } = await supabase.from("products").delete().eq("id", id);
  if (error) {
    throw new Error(`Database error deleting product: ${error.message}`);
  }
  return true;
}
