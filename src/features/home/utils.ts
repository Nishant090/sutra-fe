import { PATHS } from "../../routes/paths";
import { formatPrice } from "../../lib/format";
import type { Product } from "../products/types/product.type";
import type { HeroSlide } from "./types";
import { PRODUCT_SLIDE_BACKGROUNDS, WELCOME_SLIDE } from "./constants";

// Turns the newest products (that have a photo) into slider slides.
export function buildHeroSlides(products: Product[]): HeroSlide[] {
  const productSlides: HeroSlide[] = products
    .filter((product) => product.images.length > 0)
    .slice(0, 3)
    .map((product, index) => ({
      id: product._id,
      title: product.name,
      subtitle: `Now available for ${formatPrice(product.price)}`,
      ctaLabel: "View product",
      ctaTo: PATHS.product(product._id),
      imageUrl: product.images[0].imageUrl,
      background:
        PRODUCT_SLIDE_BACKGROUNDS[index % PRODUCT_SLIDE_BACKGROUNDS.length],
    }));

  return [WELCOME_SLIDE, ...productSlides];
}
