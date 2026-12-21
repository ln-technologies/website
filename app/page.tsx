import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import HomeSpecialties from "@/components/HomeSpecialties";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <SelectedWork />
        <HomeSpecialties />
        <CTA />
      </main>
      <Footer showWordmark />
    </>
  );
}
