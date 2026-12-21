import Hero from "@/components/Hero";
import HomeServices from "@/components/HomeServices";
import HomeWork from "@/components/HomeWork";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <HomeServices />
        <HomeWork />
        <CTA />
      </main>
      <Footer showWordmark />
    </>
  );
}
