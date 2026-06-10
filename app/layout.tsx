import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import LoadingScreen from "@/components/LoadingScreen";
import Navbar from "@/components/Navbar";
import PageTransition from "@/components/PageTransition";
import PersistentSplineBackground from "@/components/PersistentSplineBackground";

const geist = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "LN Technologies — Engineering the Future",
  description:
    "LN Technologies crafts custom software, web apps, SaaS products, and refined interfaces for ambitious teams.",
  icons: {
    icon: "/larpn.jpg",
    shortcut: "/larpn.jpg",
    // `apple` intentionally omitted — app/apple-icon.tsx supplies the
    // apple-touch-icon via Next's file convention.
  },
  appleWebApp: {
    capable: true,
    title: "LN Technologies",
    statusBarStyle: "black-translucent",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover", // fills iPhone safe-area background
  themeColor: "#000000",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    // `dark` keeps Tailwind's dark: variants always active (the site is permanently dark)
    <html lang="en" className={`${geist.variable} dark`}>
      <body className="min-h-dvh bg-ink text-white grain overflow-x-hidden">
        <LoadingScreen />
        {/* Persistent hero background (desktop only). Mounted once here so the
            Spline scene stays warm across navigation — returning home is
            instant. Sits at z-0 behind the z-10 content wrapper below. */}
        <PersistentSplineBackground />
        {/* Navbar lives in the root layout so it persists across route
            changes — putting it inside <PageTransition> caused it to
            unmount/re-animate on every navigation. */}
        <Navbar />
        <div className="relative z-10">
          <PageTransition>{children}</PageTransition>
        </div>
        <Analytics />
      </body>
    </html>
  );
}
