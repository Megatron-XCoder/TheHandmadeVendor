import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/utils/adminAuth";
import {
  fetchAllProducts,
  createProductInDb,
  updateProductInDb,
  deleteProductFromDb,
} from "@/utils/productManager";
import { slugify } from "@/utils/slugify";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const { valid: isSessionValid } = await verifyAdminSession(sessionCookie);

    if (!isSessionValid) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const products = await fetchAllProducts();
    return NextResponse.json({ success: true, products, count: products.length });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch admin products" },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const { valid: isSessionValid } = await verifyAdminSession(sessionCookie);

    if (!isSessionValid) {
      return NextResponse.json({ error: "Unauthorized curator session" }, { status: 401 });
    }

    const body = await request.json();
    const {
      title,
      price,
      discountedPrice,
      category,
      material,
      badge,
      description,
      details,
      dimensions,
      hardware,
      care,
      inStock,
      isBespoke,
      isPreorder,
      imgs,
      finishes,
    } = body;

    if (!title || !price || !category) {
      return NextResponse.json(
        { error: "Product title, price, and category are required." },
        { status: 400 }
      );
    }

    const numPrice = Number(price);
    const numDiscountedPrice = discountedPrice ? Number(discountedPrice) : numPrice;
    const cleanSlug = slugify(title);

    // Save directly to Supabase database table `public.products`
    const savedProduct = await createProductInDb({
      slug: cleanSlug,
      title: title.trim(),
      price: numPrice,
      discountedPrice: numDiscountedPrice,
      category: category.trim(),
      material: material?.trim() || "Artisanal Composite",
      badge: badge?.trim() || "Curated Edition",
      rating: 5.0,
      reviews: 0,
      inStock: inStock ?? true,
      isBespoke: isBespoke ?? false,
      isPreorder: isPreorder ?? false,
      description: description?.trim() || "",
      details: details?.trim() || "",
      dimensions: dimensions?.trim() || "",
      hardware: hardware?.trim() || "",
      care: care?.trim() || "",
      imgs: imgs || {
        thumbnails: ["/images/products/product-1-sm-1.png"],
        previews: ["/images/products/product-1-bg-1.png"],
      },
      finishes: finishes || [],
    });

    return NextResponse.json({
      success: true,
      product: savedProduct,
    });
  } catch (error: any) {
    console.error("Error creating product in database:", error);
    return NextResponse.json(
      {
        error:
          error.message ||
          "Failed to save product in database. Please verify public.products table exists in Supabase.",
      },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const { valid: isSessionValid } = await verifyAdminSession(sessionCookie);

    if (!isSessionValid) {
      return NextResponse.json({ error: "Unauthorized curator session" }, { status: 401 });
    }

    const body = await request.json();
    const { id, ...updates } = body;

    if (!id) {
      return NextResponse.json({ error: "Product ID is required for editing." }, { status: 400 });
    }

    const updatedProduct = await updateProductInDb(Number(id), updates);

    return NextResponse.json({
      success: true,
      product: updatedProduct,
    });
  } catch (error: any) {
    console.error("Error updating product in database:", error);
    return NextResponse.json(
      { error: error.message || "Failed to update product in database." },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const { valid: isSessionValid } = await verifyAdminSession(sessionCookie);

    if (!isSessionValid) {
      return NextResponse.json({ error: "Unauthorized curator session" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const idParam = searchParams.get("id");

    if (!idParam) {
      return NextResponse.json({ error: "Product ID is required." }, { status: 400 });
    }

    const id = Number(idParam);
    await deleteProductFromDb(id);

    return NextResponse.json({
      success: true,
      message: `Product ${id} deleted successfully from database.`,
    });
  } catch (error: any) {
    console.error("Error deleting product from database:", error);
    return NextResponse.json(
      { error: error.message || "Failed to delete product from database." },
      { status: 500 }
    );
  }
}
