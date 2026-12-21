// Add-ons for sites that already exist. Moved from the old UI/UX practice
// screen (components/UiUxPracticeScene.tsx) when /about was redesigned.
import {
  Box,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  PenTool,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";

export type Addon = {
  icon: LucideIcon;
  name: string;
  price: string;
  period: string;
  tagline: string;
};

export const ADDONS: Addon[] = [
  {
    icon: Box,
    name: "3D Components",
    price: "$29.99",
    period: "each",
    tagline: "Three.js scenes, models, interactive 3D for your site",
  },
  {
    icon: ShieldCheck,
    name: "Maintenance Plan",
    price: "$49.99",
    period: "/month",
    tagline: "Updates, security patches, backups, on-call fixes",
  },
  {
    icon: Globe,
    name: "Domain & DNS Setup",
    price: "$9.99",
    period: "one-time",
    tagline: "Buy, point, configure, SSL — fully done for you",
  },
  {
    icon: PenTool,
    name: "Logo Creation",
    price: "$29.99",
    period: "one-time",
    tagline: "Custom mark + wordmark, source files included",
  },
  {
    icon: ImageIcon,
    name: "Thumbnails & Banners",
    price: "$9.99",
    period: "each",
    tagline: "Social posts, YouTube thumbs, ad creatives",
  },
  {
    icon: MessageSquare,
    name: "Live Chat Widget",
    price: "$19.99",
    period: "/month",
    tagline: "AI- or human-routed chat installed on your site",
  },
  {
    icon: Sparkles,
    name: "AI Assistant Setup",
    price: "$79.99",
    period: "one-time",
    tagline: "Custom GPT trained on your business + docs",
  },
  {
    icon: TrendingUp,
    name: "SEO Boost Package",
    price: "$39.99",
    period: "one-time",
    tagline: "On-page audit, keywords, schema, indexing fixes",
  },
];
