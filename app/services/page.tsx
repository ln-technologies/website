import Footer from "@/components/Footer";
import ServicesOverview from "@/components/specialties/ServicesOverview";
import ServicesDemos from "@/components/specialties/ServicesDemos";

export default function ServicesPage() {
  return (
    <>
      <main className="min-h-dvh bg-ink">
        <ServicesOverview />
        <ServicesDemos />
      </main>
      <Footer />
    </>
  );
}
