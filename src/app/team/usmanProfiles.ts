/**
 * Usman's own site and profiles, as his site links them (read 30 Nov 2026).
 * Plain data, not a client module, so the server-rendered team page can read
 * it for the Person sameAs as well as the profile card's buttons.
 */
export const USMAN_SITE = "https://muhammadusman.sameemamjad.com";

// His site first, as the primary identity URL.
export const USMAN_PROFILES = [
  { label: "Website",  href: USMAN_SITE,                                            hover: "hover:border-teal-500/40 hover:text-teal-400 hover:bg-teal-500/5" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/muhammad-usman-the-dev/", hover: "hover:border-blue-500/40 hover:text-blue-400 hover:bg-blue-500/5" },
  { label: "GitHub",   href: "https://github.com/usmanbinamjad555",                 hover: "hover:border-gray-400/40 hover:text-gray-200 hover:bg-white/5" },
  { label: "Fiverr",   href: "https://www.fiverr.com/usman_1555",                   hover: "hover:border-emerald-500/40 hover:text-emerald-400 hover:bg-emerald-500/5" },
];
