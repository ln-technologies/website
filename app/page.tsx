import Hero from "@/components/Hero";
import SelectedWork from "@/components/SelectedWork";
import Menu from "@/components/Menu";
import CTA from "@/components/CTA";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <>
      <main>
        <Hero />
        <SelectedWork />
        <Menu />
        <CTA />
      </main>
      <Footer showWordmark />
    </>
  );
}
