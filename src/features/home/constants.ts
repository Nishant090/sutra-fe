import { PATHS } from "../../routes/paths";
import type { HeroSlide } from "./types";

// Shown first, and shown alone when the store has no products yet.
export const WELCOME_SLIDE: HeroSlide = {
  id: "welcome",
  title: "Everything you need, in one place",
  subtitle: "Browse our categories and find something you'll love.",
  ctaLabel: "Shop now",
  ctaTo: PATHS.products,
  background: "bg-primary",
};

// Background colours used by the product slides (they take turns)
export const PRODUCT_SLIDE_BACKGROUNDS = [
  "bg-teal-800",
  "bg-slate-800",
  "bg-sky-900",
];
