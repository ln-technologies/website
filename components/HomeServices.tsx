import HomeSection from "./HomeSection";

// Home: what we offer and how an engagement works. Replaces the old belt.
export default function HomeServices() {
  return (
    <HomeSection
      id="services"
      title="What we do"
      link={{ href: "/services", label: "Explore services" }}
    >
      We build websites and web apps, AI agents that answer phones and run whole
      workflows, full-stack mobile apps, and custom software like automations,
      scrapers and Chrome extensions. Every project starts with a free 30-minute
      call where we learn what you need and tell you honestly what it would take.
      Depending on the project, we&apos;ll build a free demo first, so you see it
      working before you commit. And you don&apos;t pay anything until you&apos;re
      satisfied with the result.
    </HomeSection>
  );
}
