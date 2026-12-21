export type WorkStatus = "private" | "in-progress" | "active";
export const workTypes = ["Websites", "Applications", "Projects"] as const;
export type WorkType = (typeof workTypes)[number];

export type WorkItem = {
  title: string;
  subtitle?: string;
  href?: string;
  comingSoon?: boolean;
  /** ISO year or year-month, preserving the precision of the original date. */
  date?: string;
  status?: WorkStatus;
  gallery?: string;
};

export type Category = {
  slug: string;
  name: string;
  type: WorkType;
  items: WorkItem[];
};

export const categories: Category[] = [
  {
    slug: "websites",
    name: "Websites",
    type: "Websites",
    items: [
      {
        title: "Ad Defense",
        subtitle: "Ad blocker landing page",
        href: "https://addefense.me/",
        date: "2026-06",
      },
      {
        title: "Landmark",
        subtitle: "Real estate and property listings",
        href: "https://template-3-wheat-omega.vercel.app/",
        date: "2026-07",
        gallery: "/t3-pics",
      },
      {
        title: "Atelier",
        subtitle: "Finance, consulting and training",
        href: "https://template-2-9d1ow3q3y-omar-hs-projects-cf8ee844.vercel.app/",
        date: "2026-08",
        gallery: "/t2-pics",
      },
      {
        title: "Luminary",
        subtitle: "Creative studio portfolio",
        href: "https://template-4-pink.vercel.app/#/",
        date: "2026-09",
        gallery: "/t4-pics",
      },
      {
        title: "CivicBase",
        subtitle: "Nonprofit video library and directory",
        href: "https://template-1-lime.vercel.app/",
        date: "2026-10",
        gallery: "/t1-pics",
      },
    ],
  },
  {
    slug: "client-work",
    name: "Client work",
    type: "Websites",
    items: [
      {
        title: "My Natural Me",
        subtitle: "Website",
        href: "https://dementiacaregiversupport.org/",
        date: "2026-03",
      },
      {
        title: "Kaizen PM Consulting",
        subtitle: "Website",
        href: "https://www.kaizenpmconsulting.com/",
        date: "2026-05",
      },
      {
        title: "Tab Saver",
        subtitle: "Website",
        href: "https://chromewebstore.google.com/detail/tab-saver/nonbbacblhbkhblenjgljomlllcppidp",
        date: "2026-01",
      },
    ],
  },
  {
    slug: "chrome-extensions",
    name: "Chrome Extensions",
    type: "Applications",
    items: [
      {
        title: "Ad Defense",
        subtitle: "Ad blocker",
        href: "https://chromewebstore.google.com/detail/ad-immunity-ad-blocker/lnoponmddlnbkgkmpkmdpjgclpinplkk",
        date: "2025-11",
        status: "active",
      },
      {
        title: "Tab Saver",
        subtitle: "Tab session manager",
        href: "https://chromewebstore.google.com/detail/tab-saver/nonbbacblhbkhblenjgljomlllcppidp",
        date: "2025-07",
      },
    ],
  },
  {
    slug: "applications",
    name: "Applications",
    type: "Applications",
    items: [
      {
        title: "Yapn",
        subtitle: "AI voice-agency analytics dashboard",
        date: "2025-08",
        status: "private",
      },
      {
        title: "CoverLetter AI",
        subtitle: "AI-assisted cover letter generator",
        href: "https://cover-letterai.vercel.app/",
        date: "2025-05",
      },
      {
        title: "Algorithm Visualizer",
        subtitle: "Interactive learning platform",
        href: "https://algorithm-visuals.vercel.app/",
        date: "2025-02",
      },
      {
        title: "TimeTravel",
        subtitle: "Social media automation · desktop app",
        comingSoon: true,
      },
    ],
  },
  {
    slug: "projects",
    name: "Projects",
    type: "Projects",
    items: [
      {
        title: "Flappy Face",
        subtitle: "Game",
        href: "https://omarayman23.github.io/flappyFace/",
        date: "2025",
      },
      {
        title: "Terminal ping-pong",
        subtitle: "Terminal game",
        href: "https://github.com/omarayman23/terminal-pingpong",
        date: "2025",
      },
      {
        title: "Open-source contributions",
        subtitle: "GitHub",
        href: "https://github.com/omarayman23/openSourceContributions",
        date: "2025",
      },
    ],
  },
];

export function getCategory(slug: string): Category | undefined {
  return categories.find((c) => c.slug === slug);
}
