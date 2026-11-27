import { NextResponse } from "next/server";
import { fetchAllProducts } from "@/utils/productManager";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const products = await fetchAllProducts();
    return NextResponse.json({
      success: true,
      products,
      count: products.length,
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || "Failed to fetch products" },
      { status: 500 }
    );
  }
}
