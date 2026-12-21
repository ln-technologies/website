import type { ReactElement } from "react";

type IconProps = { size?: number };

function FacebookIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M22 12.06C22 6.5 17.52 2 12 2S2 6.5 2 12.06c0 5 3.66 9.15 8.44 9.94v-7.03H7.9v-2.9h2.54V9.85c0-2.52 1.5-3.92 3.78-3.92 1.1 0 2.24.2 2.24.2v2.47h-1.26c-1.24 0-1.63.77-1.63 1.56v1.88h2.78l-.45 2.9h-2.33V22c4.78-.79 8.44-4.93 8.44-9.94Z" />
    </svg>
  );
}

function NextdoorIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 1.5 1 11h3v10a1 1 0 0 0 1 1h5v-8h4v8h5a1 1 0 0 0 1-1V11h3L12 1.5Z" />
    </svg>
  );
}

function GithubIcon({ size = 14 }: IconProps) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 .3a12 12 0 0 0-3.8 23.4c.6.1.8-.3.8-.6v-2.1c-3.3.7-4-1.6-4-1.6-.6-1.4-1.4-1.8-1.4-1.8-1.1-.7.1-.7.1-.7 1.2.1 1.9 1.3 1.9 1.3 1.1 1.9 2.9 1.3 3.6 1 .1-.8.4-1.3.8-1.6-2.7-.3-5.5-1.3-5.5-6 0-1.3.5-2.4 1.3-3.2-.1-.3-.6-1.5.1-3.2 0 0 1-.3 3.3 1.2a11.5 11.5 0 0 1 6 0c2.3-1.5 3.3-1.2 3.3-1.2.7 1.7.2 2.9.1 3.2.8.8 1.3 1.9 1.3 3.2 0 4.7-2.8 5.7-5.5 6 .4.4.8 1.1.8 2.2v3.3c0 .3.2.7.8.6A12 12 0 0 0 12 .3" />
    </svg>
  );
}

export type Social = {
  label: string;
  href: string;
  Icon: (props: IconProps) => ReactElement;
};

export const socials: Social[] = [
  {
    label: "Facebook",
    href: "https://www.facebook.com/profile.php?id=61590496850800",
    Icon: FacebookIcon,
  },
  {
    label: "Nextdoor",
    href: "https://nextdoor.com/page-admin/ads-management/?profile_id=183342606",
    Icon: NextdoorIcon,
  },
  {
    label: "GitHub",
    href: "https://github.com/omarayman23",
    Icon: GithubIcon,
  },
];

export default function SocialsStrip({ size = 14 }: IconProps) {
  return (
    <div className="flex items-center gap-2">
      {socials.map(({ label, href, Icon }) => (
        <a
          key={label}
          href={href}
          aria-label={label}
          target="_blank"
          rel="noopener noreferrer"
          className="w-9 h-9 rounded-full border border-white/15 flex items-center justify-center text-white/60 hover:text-ember hover:border-ember hover:bg-white/[0.03] transition-colors"
        >
          <Icon size={size} />
        </a>
      ))}
    </div>
  );
}
