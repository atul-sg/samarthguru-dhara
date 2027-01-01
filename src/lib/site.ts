import festivals from "@/content/wp/festivals.json";
/** Site-wide constants: contact details, navigation and the photo library. */

export const SITE_NAME = "Samarthguru Dhara";
export const SITE_TITLE = "Samarthguru Dhara | Scientific spirituality & Dhyan Yoga";
export const SITE_DESCRIPTION =
  "Samarthguru Dhara offers Siddharth Dhyan Yoga, residential retreats and online meditation programs guided by Samarthguru Siddharth Aulia at ashrams in Murthal, the Himalayas and by the Ganga.";

/**
 * The WordPress site that keeps the blog articles. Links to articles go there.
 * Set NEXT_PUBLIC_WORDPRESS_URL if WordPress moves to its own address (e.g. https://blog.samarthgurudhara.org).
 */
export const WORDPRESS_URL = (process.env.NEXT_PUBLIC_WORDPRESS_URL || "https://samarthgurudhara.org").replace(/\/$/, "");
export const wp = (path: string) => WORDPRESS_URL + path;

/** The festival articles are served here once imported (npm run import:wp); until then, on WordPress. */
export const festivalsHref = festivals.length > 0 ? "/festival-significance/" : wp("/festival-significance/");

/** Where the photos are served from. Override with NEXT_PUBLIC_MEDIA_BASE to self-host them. */
export const MEDIA_BASE = (
  process.env.NEXT_PUBLIC_MEDIA_BASE || "https://samarthguru-dhara.mitra.personaas.ai/api/media/fbuzzbj1"
).replace(/\/$/, "");

/** Builds a photo URL from its file name (without the `up-` prefix). */
export const media = (file: string) => `${MEDIA_BASE}/up-${file}`;

export const LOGO = media("samarthguru-logo-56f4e9bf0a.png");

export const CONTACT = {
  address: "Samarthguru Dham, N.H.1, 50th Milestone, GT Road, Murthal, Sonipat, Haryana 131027",
  addressMap: "https://maps.google.com/?q=Samarthguru+Dham+Murthal+Sonipat",
  phone: "+91 96714 00196",
  tel: "+919671400196",
  phone2: "00193",
  tel2: "+919671400193",
  email: "info@samarthgurudhara.org",
  bookingEmail: "booking@oshodhara.org.in",
  whatsapp: "https://wa.me/919671400196",
};

/** The Ask Samarthguru bot on WhatsApp, which knows members by their number; CONTACT.whatsapp is the ashram team. */
export const BOT_WHATSAPP = "https://wa.me/918295249098";
/** The members' app (PWA). Signed-out visitors land on its sign-in page. */
export const MEMBER_LOGIN_URL = "https://app.samarthgurudhara.org/";
/** Its address until 2027-01-01. Phones that installed the app before then may still run it from there. */
export const OLD_MEMBER_APP_ORIGIN = "https://pwa.samarthgurudhara.org";

export const waLink = (text?: string) =>
  text ? `${CONTACT.whatsapp}?text=${encodeURIComponent(text)}` : CONTACT.whatsapp;

export const SOCIALS = [
  { name: "Facebook", href: "https://www.facebook.com/samarthgurudhara" },
  { name: "Instagram", href: "https://www.instagram.com/samarthgurudhara/" },
  { name: "X", href: "https://twitter.com/SiddharthAulia" },
  { name: "YouTube", href: "https://youtube.com/c/SamarthguruSiddharthAulia" },
  { name: "WhatsApp", href: "https://wa.me/919671400196" },
] as const;

export type NavLink = { label: string; href: string; children?: NavLink[] };
export type NavItem = NavLink;

export const NAV: NavItem[] = [
  { label: "Home", href: "/" },
  {
    label: "About",
    href: "/about-us/",
    children: [
      { label: "About us", href: "/about-us/" },
      { label: "Samarthguru", href: "/samarthguru-siddharth-aulia/" },
      { label: "Global Spiritual Revolution Mission", href: "/global-spiritual-revolution-mission/" },
      { label: "Volunteer", href: "/volunteer/" },
      { label: "Donate", href: "/donate/" },
    ],
  },
  {
    label: "Programs",
    href: "/upcoming-program/",
    children: [
      { label: "All programs", href: "/upcoming-program/" },
      { label: "Sadhna path", href: "/sadhna-path/" },
      { label: "Retreats at the ashrams", href: "/offline-programs/" },
      { label: "Online programs", href: "/online-meditation-programs/" },
      { label: "Program families", href: "/program-families/" },
      { label: "Spiritual Guide (1-to-1)", href: "/spiritual-guide/" },
      { label: "Siddharth Dhyan Yoga", href: "/siddharth-dhyan-yoga/" },
      { label: "Siddharth Yogapeeth", href: "/siddharth-yogapeeth/" },
    ],
  },
  { label: "Sahaj Yoga", href: "/samarthguru-sahaj-yoga/" },
  { label: "Calendar", href: "/calendar/" },
  {
    label: "Ashram",
    href: "/ashrams/",
    children: [
      { label: "Ashrams & contact", href: "/ashrams/" },
      { label: "Dhyan Kendras", href: "/centres/" },
    ],
  },
  {
    label: "Wisdom",
    href: "/wisdom/",
    children: [
      { label: "Wisdom", href: "/wisdom/" },
      { label: "Meditation guides", href: "/meditation/" },
      { label: "Blog", href: "/blog/" },
      {
        label: "Insight",
        href: "/spiritual-gurus/",
        children: [
          { label: "Spiritual gurus", href: "/spiritual-gurus/" },
          { label: "Festival significance", href: festivalsHref },
        ],
      },
      { label: "Books", href: "/books-catalog/" },
      { label: "Video discourses", href: "/samarthguru-video-discourses/" },
      { label: "Podcasts", href: "/podcasts/" },
      { label: "Gallery", href: "/gallery/" },
      { label: "FAQ", href: "/frequently-asked-questions/" },
    ],
  },
  { label: "Contact", href: "/contact/" },
];

export const FOOTER_LINKS = {
  Programs: [
    { label: "All programs", href: "/upcoming-program/" },
    { label: "Program calendar", href: "/calendar/" },
    { label: "Dhyan Kendras (centres)", href: "/centres/" },
    { label: "Spiritual Guide consultation", href: "/spiritual-guide/" },
    { label: "Retreats at the ashrams", href: "/offline-programs/" },
    { label: "Online programs", href: "/online-meditation-programs/" },
    { label: "Health & healing", href: "/health-healing/" },
    { label: "Lifestyle & wisdom", href: "/lifestyle-wisdom/" },
    { label: "Relationship & parenting", href: "/relationship-and-parenting/" },
    { label: "Siddharth Dhyan Yoga", href: "/siddharth-dhyan-yoga/" },
    { label: "Sahaj Yoga path", href: "/samarthguru-sahaj-yoga/" },
    { label: "Sadhna path", href: "/sadhna-path/" },
    { label: "Siddharth Yogapeeth", href: "/siddharth-yogapeeth/" },
  ],
  "Samarthguru Dhara": [
    { label: "About us", href: "/about-us/" },
    { label: "Global Spiritual Revolution Mission", href: "/global-spiritual-revolution-mission/" },
    { label: "Volunteer", href: "/volunteer/" },
    { label: "Donate", href: "/donate/" },
    { label: "Books by Samarthguru", href: "/books-catalog/" },
    { label: "FAQ", href: "/frequently-asked-questions/" },
    { label: "Wisdom", href: "/wisdom/" },
    { label: "Meditation guides", href: "/meditation/" },
    { label: "Blog", href: "/blog/" },
    { label: "Video discourses", href: "/samarthguru-video-discourses/" },
    { label: "Podcasts", href: "/podcasts/" },
    { label: "Gallery", href: "/gallery/" },
    { label: "Contact", href: "/contact/" },
  ],
};

/** Opens the channel with YouTube's own question whether to subscribe. */
export const YOUTUBE_CHANNEL = "https://www.youtube.com/@Samarthgurudhara?sub_confirmation=1";

export const PHOTOS = {
  hero: media("sg2-whatsapp-image-2025-03-29-at-12-35-0-884b7c9c0e.jpg"),
  sahajVideo: media("what-is-sahaj-yoga-thumb-c1ffa3c7a8.jpg"),
  guru: media("sg-2023-01-25-13-20250328-193212-0000-sc-ae6a113d82.jpg"),
  sage: media("sg-img-3856-11zon-scaled-e1743220749741-187efa3266.jpg"),
  flame: media("sg-3x1a7939-768x512-a51e5203aa.jpg"),
  lake: media("sg-img-2670-11zon-scaled-17d49c5dbc.jpg"),
  candle: media("sg2-3x1a8742-min-scaled-641e9230ce.jpg"),
  hall: media("sg-3x1a7953-11zon-scaled-960f544cb3.jpg"),
  mountain: media("sg-madhopur-80f97e484b.jpg"),
  ganga: media("sg-karma-1280x720-2-b9aa297735.jpg"),
  murthal: media("sg-about-osd-1200x720-1-765fc124d8.jpg"),
  portrait: media("sg-samarthguru-dhara-666fe3f375.png"),
  sangha: media("sg2-img-3499-11zon-1-scaled-aeab55cd1a.jpg"),
  steps: media("sg2-web-scaled-a1ed2722c3.jpg"),
  lakeMeditation: media("sg2-advance-program-1024x578-8c710f113c.jpg"),
  yogaClass: media("sg2-produk-29-b5f6f1add1.jpg"),
  wellness: media("sg2-produk-28-66b5344dcb.jpg"),
  gate: media("sg2-whatsapp-image-2025-03-29-at-12-39-1-919f05d63a.jpg"),
  celebrate: media("sg2-78a1656-11zon-1536x1024-dec3d532df.jpg"),
  river: media("sg2-bgb-8-1536x1024-80d0ce0015.jpg"),
  dhyanOutdoor: media("sg2-produk-26-6761cacf22.jpg"),
  room: media("sg2-whatsapp-image-2025-07-17-at-16-33-0-25b0c07730.jpg"),
  motherChild: media("sg2-whatsapp-image-2025-07-17-at-16-33-3-33ede6e52e.jpg"),
  healthGarden: media("health-healing-garden-pavilion-e3ad8bb056.jpg"),
  corporateWellness: media("cat-corporate-wellness-cb5ee5dd29.jpg"),
  varHall: media("var-closeup-hall-018a45b48f.jpg"),
  groupSitting: "/photos/group-sitting.jpg",
  dhyanSeeker: "/photos/dhyan-seeker.jpg",
  dhyanHall: "/photos/dhyan-hall.jpg",
  ashramAvenue: "/photos/ashram-avenue.jpg",
  onlineSession: "/photos/online-session.jpg",
  guruSmiling: "/photos/samarthguru-smiling.jpg",
  yogaAsana: "/photos/yoga-asana.jpg",
  yogaSunrise: "/photos/yoga-sunrise.jpg",
  yogaPark: "/photos/yoga-park.jpg",
  ashramGarden: "/photos/ashram-garden.jpg",
  guidesHub: "/photos/guide-guides.jpg",
  guideHowTo: "/photos/guide-how-to-meditate.jpg",
  guideSamadhi: "/photos/guide-samadhi.jpg",
  guideKundalini: "/photos/guide-kundalini.jpg",
  guideOverthinking: "/photos/guide-overthinking.jpg",
  guideStress: "/photos/guide-stress.jpg",
  guideGuided: "/photos/guide-guided-meditation.jpg",
  guideBenefits: "/photos/guide-benefits.jpg",
  guideBestTime: "/photos/guide-best-time.jpg",
  guideSleep: "/photos/guide-sleep.jpg",
  guideKarma: "/photos/guide-karma.jpg",
  guideAfterDeath: "/photos/guide-after-death.jpg",
  centreCity: "/photos/centre-city.jpg",
};
