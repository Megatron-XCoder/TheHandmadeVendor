import React from "react";
import Hero from "./Hero";
import Categories from "./Categories";
import NewArrival from "./NewArrivals";
import PromoBanner from "./PromoBanner";
import BestSeller from "./BestSeller";
import CounDown from "./Countdown";
import Testimonials from "./Testimonials";
import Newsletter from "../Common/Newsletter";
import { Product } from "@/types/product";

interface HomeProps {
  initialProducts?: Product[];
}

const Home = ({ initialProducts = [] }: HomeProps) => {
  return (
    <main>
      <Hero />
      <Categories />
      <NewArrival initialProducts={initialProducts} />
      <PromoBanner />
      <BestSeller initialProducts={initialProducts} />
      <CounDown />
      <Testimonials />
      <Newsletter />
    </main>
  );
};

export default Home;
