import { NextRequest, NextResponse } from "next/server";
import { cookies } from "next/headers";
import { ADMIN_SESSION_COOKIE, verifyAdminSession } from "@/utils/adminAuth";
import { createClient } from "@/utils/supabase/server";
import shopData from "@/components/Shop/shopData";
import { slugify } from "@/utils/slugify";

export const dynamic = "force-dynamic";

export async function POST(request: NextRequest) {
  try {
    const cookieStore = await cookies();
    const sessionCookie = cookieStore.get(ADMIN_SESSION_COOKIE)?.value;
    const { valid: isSessionValid } = await verifyAdminSession(sessionCookie);

    if (!isSessionValid) {
      return NextResponse.json({ error: "Unauthorized curator session" }, { status: 401 });
    }

    const supabase = await createClient();

    // Check existing count
    const { count, error: countErr } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true });

    if (countErr) {
      return NextResponse.json(
        {
          error: `Database error checking products: ${countErr.message}. Ensure public.products table exists.`,
        },
        { status: 500 }
      );
    }

    // Prepare all 24 boutique creations
    const seedRows = shopData.map((p) => {
      const slug = p.slug || slugify(p.title);
      return {
        id: p.id,
        slug,
        title: p.title,
        price: p.price,
        discounted_price: p.discountedPrice || p.price,
        category: p.category,
        material: p.material,
        badge: p.badge,
        rating: p.rating || 5.0,
        reviews: p.reviews || 0,
        in_stock: p.inStock ?? true,
        is_bespoke: p.isBespoke ?? false,
        is_preorder: p.isPreorder ?? false,
        description: p.description || "",
        details:
          p.details ||
          "Handcrafted by master artisans using time-honored techniques. Each piece carries subtle unique variations in grain, texture, and patina that celebrate authentic bespoke craftsmanship.",
        dimensions: p.dimensions || "Dimensions vary by bespoke commission. Inquire with concierge.",
        hardware: p.hardware || "Solid Antiqued Brass & Hand-Burnished Joinery",
        care:
          p.care ||
          "Condition periodically with organic beeswax leather balm. Store in breathable cotton dust bag away from direct heat.",
        imgs: p.imgs || { thumbnails: [], previews: [] },
        finishes: p.finishes || [
          { name: "Heritage Tan", hex: "#C4896A" },
          { name: "Florentine Espresso", hex: "#3D2B1F" },
          { name: "Gilded Brass", hex: "#D4AF37" },
        ],
      };
    });

    // Upsert into Supabase products table
    const { error: upsertErr } = await supabase.from("products").upsert(seedRows, {
      onConflict: "id",
    });

    if (upsertErr) {
      return NextResponse.json(
        { error: `Database seed error: ${upsertErr.message}` },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: `Successfully seeded ${seedRows.length} artisanal products to Supabase database.`,
      count: seedRows.length,
    });
  } catch (error: any) {
    console.error("Seed error:", error);
    return NextResponse.json(
      { error: error.message || "Failed to seed products to database." },
      { status: 500 }
    );
  }
}
