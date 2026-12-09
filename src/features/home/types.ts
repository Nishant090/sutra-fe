export interface HeroSlide {
  id: string;
  eyebrow?: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTo: string;
  secondaryCtaLabel?: string;
  secondaryCtaTo?: string;
  imageUrl?: string;
  collageImages?: string[];
  priceTag?: string;
  // Tailwind background class for the slide
  background: string;
}
