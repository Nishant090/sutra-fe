import { PATHS } from "../../routes/paths";
import { formatPrice } from "../../lib/format";
import { getProductMinPrice, type Product } from "../products/types/product.type";
import type { HeroSlide } from "./types";
import { PRODUCT_SLIDE_BACKGROUNDS, WELCOME_SLIDE } from "./constants";

// Turns the newest products (that have a photo) into editorial hero slides.
export function buildHeroSlides(products: Product[]): HeroSlide[] {
  const withPhotos = products.filter((product) => product.images.length > 0);

  const welcomeSlide: HeroSlide = {
    ...WELCOME_SLIDE,
    collageImages: withPhotos
      .slice(0, 2)
      .map((product) => product.images[0].imageUrl),
  };

  const productSlides: HeroSlide[] = withPhotos
    .slice(0, 3)
    .map((product, index) => {
      const categoryName =
        typeof product.categoryId === "string"
          ? ""
          : product.categoryId?.name;

      return {
        id: product._id,
        eyebrow: categoryName
          ? `Featured · ${categoryName}`
          : "Featured Arrival",
        title: product.name,
        subtitle:
          product.description?.trim() ||
          "A signature piece from our latest collection, tailored for effortless styling.",
        ctaLabel: "Shop this piece",
        ctaTo: PATHS.product(product._id),
        secondaryCtaLabel: "View all arrivals",
        secondaryCtaTo: PATHS.products,
        imageUrl: product.images[0].imageUrl,
        priceTag: formatPrice(getProductMinPrice(product)),
        background:
          PRODUCT_SLIDE_BACKGROUNDS[index % PRODUCT_SLIDE_BACKGROUNDS.length],
      };
    });

  return [welcomeSlide, ...productSlides];
}
