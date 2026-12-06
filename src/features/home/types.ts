export interface HeroSlide {
  id: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaTo: string;
  imageUrl?: string;
  // Tailwind background class for the slide
  background: string;
}
