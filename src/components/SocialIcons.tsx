/** Small brand marks for the social links (lucide no longer ships brand icons). */
import type { SVGProps } from "react";
import { SOCIALS } from "@/lib/site";

const base = (props: SVGProps<SVGSVGElement>) => ({
  width: 18,
  height: 18,
  viewBox: "0 0 24 24",
  fill: "currentColor",
  "aria-hidden": true,
  ...props,
});

export const FacebookIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M13.5 22v-8.2h2.8l.4-3.2h-3.2V8.5c0-.9.3-1.6 1.6-1.6h1.7V4.1c-.3 0-1.3-.1-2.5-.1-2.5 0-4.2 1.5-4.2 4.3v2.4H7.3v3.2h2.8V22h3.4z" />
  </svg>
);
export const InstagramIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M12 7.3a4.7 4.7 0 1 0 0 9.4 4.7 4.7 0 0 0 0-9.4zm0 7.8a3.1 3.1 0 1 1 0-6.2 3.1 3.1 0 0 1 0 6.2zm6-8a1.1 1.1 0 1 1-2.2 0 1.1 1.1 0 0 1 2.2 0zM21.9 8.2c-.1-1.6-.4-3-1.6-4.1-1.1-1.2-2.6-1.5-4.1-1.6-1.6-.1-6.6-.1-8.2 0-1.6.1-3 .4-4.1 1.6C2.7 5.2 2.3 6.6 2.2 8.2c-.1 1.6-.1 6.6 0 8.2.1 1.6.4 3 1.6 4.1 1.2 1.2 2.6 1.5 4.1 1.6 1.6.1 6.6.1 8.2 0 1.6-.1 3-.4 4.1-1.6 1.2-1.1 1.5-2.6 1.6-4.1.1-1.6.1-6.6.1-8.2zm-2.1 10.6a3.2 3.2 0 0 1-1.8 1.8c-1.3.5-4.3.4-5.7.4s-4.4.1-5.7-.4a3.2 3.2 0 0 1-1.8-1.8c-.5-1.3-.4-4.3-.4-5.7s-.1-4.4.4-5.7A3.2 3.2 0 0 1 6.6 5.6c1.3-.5 4.3-.4 5.7-.4s4.4-.1 5.7.4a3.2 3.2 0 0 1 1.8 1.8c.5 1.3.4 4.3.4 5.7s.1 4.4-.4 5.7z" />
  </svg>
);
export const XIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M17.8 3h3.1l-6.8 7.7L22 21h-6.2l-4.9-6.4L5.3 21H2.2l7.2-8.3L1.9 3h6.4l4.4 5.8L17.8 3zm-1.1 16.2h1.7L7.4 4.7H5.6l11.1 14.5z" />
  </svg>
);
export const YoutubeIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M23 7.2a3 3 0 0 0-2.1-2.1C19 4.6 12 4.6 12 4.6s-7 0-8.9.5A3 3 0 0 0 1 7.2 31 31 0 0 0 .5 12a31 31 0 0 0 .5 4.8 3 3 0 0 0 2.1 2.1c1.9.5 8.9.5 8.9.5s7 0 8.9-.5a3 3 0 0 0 2.1-2.1 31 31 0 0 0 .5-4.8 31 31 0 0 0-.5-4.8zM9.7 15V9l5.8 3-5.8 3z" />
  </svg>
);
export const WhatsappIcon = (p: SVGProps<SVGSVGElement>) => (
  <svg {...base(p)}>
    <path d="M17.5 14.4c-.3-.1-1.8-.9-2-1s-.5-.1-.7.1-.8 1-.9 1.2-.3.2-.6.1a8.2 8.2 0 0 1-4-3.5c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-.9-2.2c-.2-.6-.5-.5-.7-.5h-.6a1.1 1.1 0 0 0-.8.4 3.4 3.4 0 0 0-1.1 2.5 5.9 5.9 0 0 0 1.2 3.1 13.4 13.4 0 0 0 5.2 4.6c1.9.8 2.7.9 3.6.8a3.1 3.1 0 0 0 2-1.4 2.5 2.5 0 0 0 .2-1.4c-.1-.1-.3-.2-.6-.3zM12 21.8a9.9 9.9 0 0 1-5-1.4l-.4-.2-3.7 1 1-3.6-.2-.4A9.8 9.8 0 1 1 12 21.8zM20.5 3.5A11.8 11.8 0 0 0 1.9 17.7L.2 24l6.4-1.7a11.8 11.8 0 0 0 5.6 1.4A11.8 11.8 0 0 0 20.5 3.5z" />
  </svg>
);

export const SOCIAL_ICON = {
  Facebook: FacebookIcon,
  Instagram: InstagramIcon,
  X: XIcon,
  YouTube: YoutubeIcon,
  WhatsApp: WhatsappIcon,
} as const;

/** Brand colour of each network's round badge (as on the WordPress top bar). */
const SOCIAL_BG: Record<string, string> = {
  Facebook: "#1877F2",
  Instagram: "#262626",
  X: "#000000",
  YouTube: "#E62117",
  WhatsApp: "#25D366",
};

/**
 * Round, brand-coloured links to the social profiles.
 * `only` picks which networks to show (default: all in SOCIALS).
 */
export function SocialLinks({
  size = 32,
  only,
  className = "",
}: {
  size?: number;
  only?: readonly (typeof SOCIALS)[number]["name"][];
  className?: string;
}) {
  const list = only ? SOCIALS.filter((s) => only.includes(s.name)) : SOCIALS;
  return (
    <div className={`flex items-center gap-2 ${className}`}>
      {list.map((s) => {
        const Icon = SOCIAL_ICON[s.name];
        return (
          <a
            key={s.name}
            href={s.href}
            target="_blank"
            rel="noopener"
            aria-label={s.name}
            title={s.name}
            className="grid place-items-center rounded-full !text-white no-underline transition hover:scale-110 hover:opacity-90"
            style={{ width: size, height: size, background: SOCIAL_BG[s.name] }}
          >
            <Icon
              width={Math.round(size * 0.5)}
              height={Math.round(size * 0.5)}
            />
          </a>
        );
      })}
    </div>
  );
}
