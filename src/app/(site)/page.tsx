import Home from "@/components/Home";
import { fetchAllProducts } from "@/utils/productManager";
import { Metadata } from "next";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Home | The Handmade Vendor",
  description: "A state-of-the-art e-commerce boutique engineered for bespoke heirloom creations, master artisans, and discerning patrons.",
};

export default async function HomePage() {
  const products = await fetchAllProducts();

  return (
    <>
      <Home initialProducts={products} />
    </>
  );
}
