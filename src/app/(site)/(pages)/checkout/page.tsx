import React, { Suspense } from "react";
import Checkout from "@/components/Checkout";

import { Metadata } from "next";
export const metadata: Metadata = {
  title: "Checkout | The Handmade Vendor",
  description: "Artisanal Commission Checkout | The Handmade Vendor",
};

const CheckoutPage = () => {
  return (
    <main>
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center bg-[#FFFAF5]">
            <div className="flex flex-col items-center gap-3">
              <div className="w-10 h-10 border-2 border-[#C4896A] border-t-transparent rounded-full animate-spin" />
              <p className="text-xs uppercase tracking-widest text-[#7A6B5D] font-medium">
                Preparing Atelier Checkout...
              </p>
            </div>
          </div>
        }
      >
        <Checkout />
      </Suspense>
    </main>
  );
};

export default CheckoutPage;
