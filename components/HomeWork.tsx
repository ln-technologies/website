import HomeSection from "./HomeSection";

// Home: a short account of the work. The full timeline lives on /work.
export default function HomeWork() {
  return (
    <HomeSection
      id="work"
      title="Our work"
      link={{ href: "/work", label: "See all work" }}
    >
      We specialize in full-stack development: the screens people use, the APIs
      and databases behind them, and the hosting that keeps it all running. That
      range shows in what we&apos;ve shipped: full-stack web apps, Chrome
      extensions on the Web Store, AI voice agents that pick up the phone for
      businesses, agentic workflows that connect tools like HubSpot, Slack and
      Stripe, client websites, and a few games along the way. Most of it started
      as one problem someone wanted gone.
    </HomeSection>
  );
}
