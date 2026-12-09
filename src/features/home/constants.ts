import { PATHS } from "../../routes/paths";
import type { HeroSlide } from "./types";

// Shown first, and shown alone when the store has no products yet.
export const WELCOME_SLIDE: HeroSlide = {
  id: "welcome",
  eyebrow: "New Season · 2026 Edit",
  title: "Woven for quiet, everyday elegance",
  subtitle:
    "Discover contemporary silhouettes, breathable natural fabrics, and timeless wardrobe essentials crafted with intention.",
  ctaLabel: "Explore collection",
  ctaTo: PATHS.products,
  secondaryCtaLabel: "Browse categories",
  secondaryCtaTo: PATHS.categories,
  background: "bg-gradient-to-br from-[#1C1917] via-[#29231F] to-[#3B2E26]",
};

// Editorial dark backgrounds used by the featured product slides
export const PRODUCT_SLIDE_BACKGROUNDS = [
  "bg-gradient-to-br from-[#231D1A] via-[#342923] to-[#4A372D]",
  "bg-gradient-to-br from-[#1C201E] via-[#262D2A] to-[#323C37]",
  "bg-gradient-to-br from-[#1F1D24] via-[#2B2732] to-[#3A3343]",
];
